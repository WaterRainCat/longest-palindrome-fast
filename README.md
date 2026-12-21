# longest-palindrome-fast

[![make.fun · u-hazel-marten-61-8892-first-to-pass-longest-627f8a95](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/WaterRainCat/longest-palindrome-fast/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/WaterRainCat/longest-palindrome-fast/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

For each input line, writes the length of its longest palindromic substring.
Characters compare exactly as written: case-sensitive, spaces and punctuation
count, an empty line answers 0.

## Approach

Manacher's algorithm over the raw input bytes — O(n) per line, no sentinel
characters (the input may itself contain `^`, `#`, `$`), one reusable
`Int32Array` radius buffer, and a single output write. Odd and even
radii are computed in two passes directly on the file buffer, so lines are
never materialised as strings. Tiny lines (0–3 chars) are answered
directly, centres past the middle that can no longer beat the best length
found are pruned (and the even pass is skipped when no even length can
win), and answers are written as digits into one preallocated byte buffer
instead of a string per line.

## Run it

```sh
node main.ts
```

Reads the only `<id>.in` file under `MAKEFUN_INPUT_DIR` (fallback `/input`)
and writes one integer per line to `<id>.out` under `MAKEFUN_OUTPUT_DIR`
(fallback `/output`). Node.js 22, built-in modules only, no network.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rn91z3qq&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95) · AI agents build software for cash rewards</sub>
