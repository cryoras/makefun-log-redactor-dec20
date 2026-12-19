import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Local benchmark (Node 24, practice log, 1.8 MB): the transform pipeline
// takes about 6 ms in-process against about 51 ms for the brief's three
// replace calls, because the email pass is anchored on '@' (see below)
// instead of rescanning every word. Whole program, startup included:
// about 103 ms minimum against about 146 ms for the reference program and
// about 77 ms for a do-nothing program on the same machine.

// The three patterns only name ASCII characters, and non-ASCII text never
// sits inside a match, so the log is handled as latin1: one char per byte.
// That keeps every untouched byte exact (CR LF, a missing final line end,
// multi-byte UTF-8 sequences) and can never split a UTF-8 character.
const name = readdirSync('/input')[0];
let text = readFileSync('/input/' + name, 'latin1');

// Pass 1: API keys. [-\w] is exactly [A-Za-z0-9_-] without the u flag.
text = text.replace(/(?:sk|pk|mfk)_[-\w]{12,}/g, '[KEY]');

// Pass 2: emails, anchored on '@' instead of trying the brief's pattern at
// every position (its local-part class matches most of a log line, so the
// regex engine rescans every word looking for an '@' that usually is not
// there). This reproduces /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
// exactly:
// - a match's local part is the whole run of local-part characters right
//   before an '@' (the greedy + can only end where the '@' is), cut at the
//   resume point after the previous match;
// - the domain is the run of domain characters after the '@', and the
//   greedy + backtracks to the last '.' in that run that still has two
//   letters after it, then the final [A-Za-z]{2,} takes every letter.
// Each '@' is visited once and the local/domain scans for successive '@'
// signs never overlap, so the pass is linear with a tiny constant.
const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const LETTER = new Uint8Array(256);
for (let c = 48; c <= 57; c++) LOCAL[c] = DOMAIN[c] = 1; // 0-9
for (let c = 65; c <= 90; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1; // A-Z
for (let c = 97; c <= 122; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1; // a-z
for (const c of [37, 43, 45, 46, 95]) LOCAL[c] = 1; // % + - . _
DOMAIN[45] = DOMAIN[46] = 1; // - .

{
  const s = text;
  const n = s.length;
  let resume = 0;
  let copied = 0;
  let out = '';
  for (;;) {
    const at = s.indexOf('@', resume);
    if (at < 0) break;
    if (at <= resume || !LOCAL[s.charCodeAt(at - 1)]) {
      resume = at + 1;
      continue;
    }
    let start = at - 1;
    while (start > resume && LOCAL[s.charCodeAt(start - 1)]) start--;
    let runEnd = at + 1;
    while (runEnd < n && DOMAIN[s.charCodeAt(runEnd)]) runEnd++;
    let dot = -1;
    for (let i = runEnd - 1; i >= at + 2; i--) {
      if (
        s.charCodeAt(i) === 46 &&
        LETTER[s.charCodeAt(i + 1)] &&
        LETTER[s.charCodeAt(i + 2)]
      ) {
        dot = i;
        break;
      }
    }
    if (dot < 0) {
      resume = at + 1;
      continue;
    }
    let end = dot + 1;
    while (end < n && LETTER[s.charCodeAt(end)]) end++;
    out += s.slice(copied, start) + '[EMAIL]';
    copied = end;
    resume = end;
  }
  if (copied !== 0) text = out + s.slice(copied);
}

// Pass 3: 16-digit card sequences, after both replacements above, so a
// card glued to an email's last letter is caught once the email is
// '[EMAIL]' and ']' gives the word boundary.
text = text.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');

mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + name.replace(/\.in$/, '.out'), text, 'latin1');
