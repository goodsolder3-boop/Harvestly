export function nowMs() {
  return Date.now();
}

export function addDaysMs(baseMs: number, days: number) {
  return baseMs + days * 24 * 60 * 60 * 1000;
}

export function addHoursMs(baseMs: number, hours: number) {
  return baseMs + hours * 60 * 60 * 1000;
}

export function isAfterNow(iso?: string) {
  if (!iso) return false;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return false;
  return t > Date.now();
}

export function isExpired(iso?: string) {
  if (!iso) return false;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return false;
  return Date.now() > t;
}

