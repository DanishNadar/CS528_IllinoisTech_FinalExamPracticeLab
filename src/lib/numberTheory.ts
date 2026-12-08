// Exact modular arithmetic on BigInt, exposed with plain-number signatures for small course values
export function modPow(base: number, exponent: number, modulus: number): number {
  let result = 1n;
  let square = BigInt(mod(base, modulus));
  let remaining = BigInt(exponent);
  const m = BigInt(modulus);
  while (remaining > 0n) {
    if (remaining & 1n) result = (result * square) % m;
    square = (square * square) % m;
    remaining >>= 1n;
  }
  return Number(result % m);
}

export const mod = (a: number, n: number): number => ((a % n) + n) % n;

export function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}

// Extended Euclid; returns null when the inverse does not exist
export function modInv(a: number, n: number): number | null {
  let [r0, r1, s0, s1] = [mod(a, n), n, 1, 0];
  while (r1) {
    const q = Math.floor(r0 / r1);
    [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
  }
  return r0 === 1 ? mod(s0, n) : null;
}

export function inverse(a: number, n: number): number {
  const result = modInv(a, n);
  if (result === null) throw new Error(`${a} has no inverse modulo ${n}`);
  return result;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;

// Repeated squaring written out the way it is done by hand
export function powSteps(base: number, exponent: number, modulus: number): string {
  const lines: string[] = [];
  let square = mod(base, modulus);
  const used: { power: number; value: number }[] = [];
  if (exponent & 1) used.push({ power: 1, value: square });
  for (let power = 2; power <= exponent; power *= 2) {
    const next = (square * square) % modulus;
    lines.push(`- $${base}^{${power}} \\equiv ${square}^2 = ${square * square} \\equiv ${next} \\pmod{${modulus}}$`);
    square = next;
    if (exponent & power) used.push({ power, value: square });
  }
  if (used.length > 1) {
    const powers = used.map(u => u.power).reverse().join('+');
    lines.push(`- $${exponent} = ${powers}$, so multiply the matching squares, reducing each time:`);
    let product = used[0].value;
    for (const u of used.slice(1)) {
      const next = (product * u.value) % modulus;
      lines.push(`- $${product} \\cdot ${u.value} = ${product * u.value} \\equiv ${next} \\pmod{${modulus}}$`);
      product = next;
    }
  }
  lines.push(`- Therefore $${base}^{${exponent}} \\bmod ${modulus} = ${modPow(base, exponent, modulus)}$`);
  return lines.join('\n');
}

// Finds d by scanning 1 + k*phi for the first multiple of e
export function inverseSteps(e: number, phi: number): string {
  const d = inverse(e, phi);
  const k = (e * d - 1) / phi;
  return `We need $${e}d \\equiv 1 \\pmod{${phi}}$, so $${e}d = 1 + ${phi}k$ for some integer $k$. Try $k=1,2,\\dots$ until $${e}$ divides $1+${phi}k$. The first hit is $k=${k}$: $1+${phi}\\cdot ${k} = ${e * d} = ${e}\\cdot ${d}$.\n\n$$d = ${d}, \\qquad \\text{check: } ${e}\\cdot ${d} = ${e * d} \\equiv 1 \\pmod{${phi}}$$`;
}
