export function normalizeSpaces(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function normalizePhone(value: string) {
  return String(value || '').replace(/\D/g, '').slice(0, 15);
}

export function isValidSpanishPhone(value: string) {
  const phone = normalizePhone(value);
  return /^\d{9}$/.test(phone);
}

export function formatPersonName(value: string) {
  return normalizeSpaces(value)
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function isValidPersonName(value: string) {
  const name = normalizeSpaces(value);
  if (name.length < 2 || name.length > 80) return false;
  return /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/.test(name);
}
