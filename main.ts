// Longest palindromic substring length per line.
// Input: printable ASCII lines (LF-terminated) in the only file under
// MAKEFUN_INPUT_DIR (fallback /input). Output: one integer per line in
// MAKEFUN_OUTPUT_DIR (fallback /output) as <id>.out.
// Characters compare exactly: case-sensitive, spaces and punctuation count,
// empty line -> 0. Manacher's algorithm, O(n) per line over raw bytes,
// no sentinel characters (input may contain ^ # $), reusable radius buffer.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inFile = readdirSync(inDir).find((f) => f.endsWith(".in")) ?? readdirSync(inDir)[0];
const id = inFile.replace(/\.in$/, "");
const data: Buffer = readFileSync(join(inDir, inFile));

// Radius buffer reused across lines; lines are at most 5000 chars per spec,
// but grow if a longer line ever appears.
let d = new Int32Array(8192);

// Longest palindromic substring length in data[start, start+n).
function longest(start: number, n: number): number {
  if (n === 0) return 0;
  if (n > d.length) d = new Int32Array(n);
  let best = 1;

  // Odd lengths: d[i] = radius count, palindrome is [i-d[i]+1, i+d[i]-1],
  // length 2*d[i]-1.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      data[start + i - k] === data[start + i + k]
    ) {
      k++;
    }
    d[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
    if (best === n) return n;
  }

  // Even lengths: d[i] = radius, palindrome is [i-d[i], i+d[i]-1],
  // length 2*d[i].
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      data[start + i - k - 1] === data[start + i + k]
    ) {
      k++;
    }
    d[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
    if (best === n) return n;
  }

  return best;
}

const out: string[] = [];
let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    // LF: line is [lineStart, i); nothing after the final LF is a line.
    out.push(String(longest(lineStart, i - lineStart)));
    lineStart = i + 1;
  }
}
// Spec guarantees a trailing LF; if absent, the tail is still a line.
if (lineStart < data.length) {
  out.push(String(longest(lineStart, data.length - lineStart)));
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, `${id}.out`), out.length ? out.join("\n") + "\n" : "");
