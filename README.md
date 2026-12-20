# Resume-clamped @-scan emails, native key/card passes, latin1 byte-exact

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/linjiangyu52-coder/fastest-log-secret-redactor-p564/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/linjiangyu52-coder/fastest-log-secret-redactor-p564/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

An entry for [Fastest Log Secret Redactor: Mask PII & Keys](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) on make.fun.

`main.ts` reads `/input/<id>.in`, writes `/output/<id>.out`, and replaces,
in the mandated order, API keys with `[KEY]`, email addresses with
`[EMAIL]`, and 16-digit card sequences with `[CARD]`, leaving every other
byte untouched. Latin1 decoding keeps a 1:1 byte-to-char mapping so
non-UTF-8 bytes round-trip exactly.

The email pass is a hand-written scanner anchored on `@` hops instead of
the reference regex: on long near-miss runs the regex retries from every
offset and goes quadratic, while the scanner inspects each local/domain
run once, reproducing the regex's greedy last-usable-dot domain choice
exactly. Keys and cards use native regexes. On the public practice log
the email pass drops from ~110 ms to ~2 ms.
