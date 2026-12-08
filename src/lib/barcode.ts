const LEFT = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
const invert = (bits: string) => [...bits].map((b) => (b === "1" ? "0" : "1")).join("");
const reverse = (bits: string) => [...bits].reverse().join("");

/**
 * SVG path (95 units wide) of the EAN-13 barcode for a UPC or EAN, or null when
 * the check digit is wrong. A 12-digit UPC is an EAN-13 with a leading zero.
 */
export function barcodePath(code: string | null, height: number): string | null {
  const ean = (code ?? "").padStart(13, "0");
  if (!code || !/^\d{13}$/.test(ean)) return null;
  const digits = [...ean].map(Number);
  if (digits.reduce((sum, d, i) => sum + d * (i % 2 ? 3 : 1), 0) % 10 !== 0) return null;

  const left = digits
    .slice(1, 7)
    .map((d, i) => (PARITY[digits[0]][i] === "L" ? LEFT[d] : reverse(invert(LEFT[d]))));
  const right = digits.slice(7).map((d) => invert(LEFT[d]));
  const bits = `101${left.join("")}01010${right.join("")}101`;
  return [...bits].map((b, x) => (b === "1" ? `M${x} 0h1v${height}h-1z` : "")).join("");
}
