/**
 * Validation utilities recovered from Licentra (`jr`, `Mr`, `Nr`)
 * and aligned with DVLD Egypt backend Zod schemas.
 */

export function validateEgyptianNID(nid) {
  if (!nid) return false;
  const trimmed = String(nid).trim();
  if (!/^[23][0-9]{13}$/.test(trimmed)) return false;
  const century = trimmed[0] === '2' ? '19' : '20';
  const year = Number(century + trimmed.substring(1, 3));
  const month = Number(trimmed.substring(3, 5));
  const day = Number(trimmed.substring(5, 7));
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}

export function parseEgyptianNID(nid) {
  if (!validateEgyptianNID(nid)) return null;
  const trimmed = String(nid).trim();
  const century = trimmed[0] === '2' ? '19' : '20';
  const year = century + trimmed.substring(1, 3);
  const month = trimmed.substring(3, 5);
  const day = trimmed.substring(5, 7);
  const governorateCode = trimmed.substring(7, 9);
  const genderDigit = Number(trimmed[12]);
  return {
    normalized: trimmed,
    dateOfBirth: `${year}-${month}-${day}`,
    governorateCode,
    gender: genderDigit % 2 === 1 ? 'male' : 'female',
  };
}

export function validatePassword(password) {
  if (!password || password.length < 8) {
    return { valid: false, score: 0 };
  }
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return { valid: score >= 3, score };
}

export function validateEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function validateEgyptianPhone(phone) {
  if (!phone) return false;
  const digits = String(phone).replace(/[\s-]/g, '');
  return /^(\+20|0020|0)?1[0125][0-9]{8}$/.test(digits);
}
