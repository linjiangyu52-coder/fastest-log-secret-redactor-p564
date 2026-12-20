// Log secret redactor, byte-exact and backtrack-free.
//
// Order is mandated: keys, then emails, then cards, each pass seeing the
// previous pass's replacements. Latin1 gives a 1:1 byte<->char mapping, so
// every untouched byte round-trips exactly (invalid UTF-8 included).
//
// Keys and cards stay native regexes: both are linear enough in practice.
// The email regex is the trap -- on long near-miss runs of local/domain
// characters it retries from every offset and goes quadratic. So emails
// get a hand scanner anchored on indexOf("@") hops instead:
//
//   * local part  = maximal [A-Za-z0-9._%+-] run ending at the "@",
//                   clamped at the end of the previous match, because the
//                   "[EMAIL]" just emitted ends in "]", not a local char;
//   * domain part = maximal [A-Za-z0-9.-] run after the "@"; the regex's
//                   greedy domain backtracks to the LAST dot that still
//                   has >= 2 letters after it, then the TLD takes the
//                   whole letter run. One forward scan records that dot.
//
// Each "@" is visited once and the local/domain runs it inspects are
// disjoint from the next "@"'s, so the whole pass is linear.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const KEY = /(?:[sp]|mf)k_[A-Za-z0-9_-]{12,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

// Byte-class tables for the email scanner (latin1 codes are < 256).
const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const ALPHA = new Uint8Array(256);
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-")
  LOCAL[c.charCodeAt(0)] = 1;
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-")
  DOMAIN[c.charCodeAt(0)] = 1;
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")
  ALPHA[c.charCodeAt(0)] = 1;

function emails(s: string): string {
  let at = s.indexOf("@");
  if (at < 0) return s;
  const n = s.length;
  let out = "";
  let last = 0; // copy pointer: s[0..last) is already emitted
  while (at >= 0) {
    let start = at;
    while (start > last && LOCAL[s.charCodeAt(start - 1)]) start--;
    if (start === at) { // empty local part: this "@" can never match
      at = s.indexOf("@", at + 1);
      continue;
    }
    // Scan the domain run once, remembering the last dot with a TLD.
    let j = at + 1;
    let dot = -1;
    while (j < n && DOMAIN[s.charCodeAt(j)]) {
      if (s.charCodeAt(j) === 46 && j > at + 1 &&
          ALPHA[s.charCodeAt(j + 1)] && ALPHA[s.charCodeAt(j + 2)])
        dot = j;
      j++;
    }
    if (dot < 0) { // no usable dot; next "@" is at or after j
      at = s.indexOf("@", j);
      continue;
    }
    let end = dot + 1;
    while (end < n && ALPHA[s.charCodeAt(end)]) end++;
    out += s.slice(last, start) + "[EMAIL]";
    last = end;
    at = s.indexOf("@", end);
  }
  return last ? out + s.slice(last) : s;
}

function redact(s: string): string {
  if (s.includes("k_")) s = s.replace(KEY, "[KEY]");
  s = emails(s);
  return s.replace(CARD, "[CARD]");
}

let files: string[] = [];
try { files = readdirSync("/input").filter((f) => f.endsWith(".in")); } catch {}
if (files.length) {
  mkdirSync("/output", { recursive: true });
  for (const f of files) {
    const s = readFileSync("/input/" + f, "latin1");
    writeFileSync("/output/" + f.slice(0, -3) + ".out", redact(s), "latin1");
  }
} else {
  const s = readFileSync(0, "latin1");
  process.stdout.write(Buffer.from(redact(s), "latin1"));
}
