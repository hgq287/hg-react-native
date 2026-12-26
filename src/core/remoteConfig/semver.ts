function parseParts(version: string): [number, number, number] {
  const cleaned = version.trim().replace(/^v/i, '').split('-')[0] ?? '';
  const parts = cleaned.split('.').map(part => {
    const num = Number.parseInt(part, 10);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  });
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export function compareSemver(a: string, b: string): -1 | 0 | 1 {
  const pa = parseParts(a);
  const pb = parseParts(b);
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] < pb[i]) {
      return -1;
    }
    if (pa[i] > pb[i]) {
      return 1;
    }
  }
  return 0;
}

export function isVersionBelow(current: string, min: string): boolean {
  return compareSemver(current, min) < 0;
}
