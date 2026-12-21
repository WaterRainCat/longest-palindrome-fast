// Longest palindromic substring length per line.
// Input: printable ASCII lines (LF-terminated) in the only file under
// MAKEFUN_INPUT_DIR (fallback /input). Output: one integer per line in
// MAKEFUN_OUTPUT_DIR (fallback /output) as <id>.out.
// Characters compare exactly: case-sensitive, spaces and punctuation count,
// empty line -> 0. Manacher's algorithm, O(n) per line over raw bytes,
// no sentinel characters (input may contain ^ # $), reusable radius buffer.
// Revision: tiny-line fast path (many tests are mostly 0-4 char lines),
// tail pruning of centres that can no longer beat the best length found,
// skipping the even pass when no even length can beat it, answers written
// as digits into one preallocated byte buffer instead of a string per line
// (20,000-line tests), and a single deterministic input-file lookup.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// One directory read; prefer a .in file, deterministically if several exist.
const entries = readdirSync(inDir).sort();
const inFile = entries.find((f) => f.endsWith(".in")) ?? entries[0];
if (inFile === undefined) throw new Error(`no input file in ${inDir}`);
const id = inFile.replace(/\.in$/, "");
const data: Buffer = readFileSync(join(inDir, inFile));

// Radius buffer reused across lines; lines are at most 5000 chars per spec,
// but grow if a longer line ever appears.
let d = new Int32Array(8192);

// Longest palindromic substring length in data[start, start+n).
function longest(start: number, n: number): number {
  if (n === 0) return 0;
  // Tiny lines are common (empty/tiny and many-short-lines tests); answer
  // them directly instead of running both Manacher passes.
  if (n === 1) return 1;
  if (n === 2) return data[start] === data[start + 1] ? 2 : 1;
  if (n === 3) {
    if (data[start] === data[start + 2]) return 3;
    return data[start] === data[start + 1] || data[start + 1] === data[start + 2]
      ? 2
      : 1;
  }
  if (n > d.length) d = new Int32Array(n);
  let best = 1;

  // Odd lengths: d[i] = radius count, palindrome is [i-d[i]+1, i+d[i]-1],
  // length 2*d[i]-1.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    // Past the middle the longest odd palindrome centred at i is
    // 2*(n-1-i)+1 and only shrinks for later centres; once that cannot
    // beat best, no later centre can either. Breaking is safe: Manacher
    // mirror lookups only read d[] at indices left of the current centre.
    if (2 * i >= n && 2 * (n - 1 - i) + 1 <= best) break;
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

  // No even length can beat best (e.g. best = n-1 with n odd): skip pass.
  if (best >= (n % 2 === 0 ? n : n - 1)) return best;

  // Even lengths: d[i] = radius, palindrome is [i-d[i], i+d[i]-1],
  // length 2*d[i].
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    // Same tail pruning: past the middle the longest even palindrome
    // centred at i is 2*(n-i), shrinking for later centres.
    if (2 * i >= n && 2 * (n - i) <= best) break;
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

// Answers go straight into one byte buffer: no string per line, one write.
// Bound: a line of L chars occupies L+1 input bytes (L for a final line
// without LF) and produces digits(L)+1 output bytes, which is at most
// twice its input bytes for every L (worst case the empty line: 1 -> 2),
// so 2*data.length always suffices; the +8 is slack for an empty file.
const outBuf = Buffer.alloc(2 * data.length + 8);
let outPos = 0;
function emit(value: number): void {
  let div = 1;
  while (div * 10 <= value) div *= 10;
  while (div > 0) {
    outBuf[outPos++] = 48 + ((value / div) | 0); // '0' + digit
    value %= div;
    div = (div / 10) | 0;
  }
  outBuf[outPos++] = 10; // LF
}

let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    // LF: line is [lineStart, i); nothing after the final LF is a line.
    emit(longest(lineStart, i - lineStart));
    lineStart = i + 1;
  }
}
// Spec guarantees a trailing LF; if absent, the tail is still a line.
if (lineStart < data.length) {
  emit(longest(lineStart, data.length - lineStart));
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, `${id}.out`), outBuf.subarray(0, outPos));
