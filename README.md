# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/cryoras/makefun-log-redactor-dec20/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/cryoras/makefun-log-redactor-dec20/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

A single-file Node.js 22 program (`main.ts`, plain JavaScript) that scrubs a
raw log in three ordered passes: API keys become `[KEY]`, email addresses
become `[EMAIL]`, and 16-digit card sequences become `[CARD]`. Every other
byte is left exactly as it was, including CR LF line ends and a missing
final line end.

The passes run in the brief's order on the whole text, so a key inside an
email is masked first and a card glued to the end of an email is still
caught after the email becomes `[EMAIL]`. The text is handled byte for
byte (latin1), which is exact here because every character the three
patterns can match is ASCII and non-ASCII bytes pass through untouched;
that also avoids any risk of splitting a multi-byte UTF-8 character.

## Run

The grader places one input file in `/input/` and expects the sanitized
log at the matching path in `/output/`:

```sh
node main.ts
```

Built for make.fun.
