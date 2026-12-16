/**
 * Formatting helpers for EGP piasters, Cairo dates, localized text, and status badges.
 */

export function formatEgpFromPiasters(piasters, { showDecimals = false } = {}) {
  const num = Number(piasters ?? 0);
  const egp = num / 100;
  if (showDecimals) {
    return `EGP ${egp.toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `EGP ${egp.toLocaleString('en-EG', { maximumFractionDigits: 2 })}`;
}

export function formatDate(value, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo', ...options });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-GB', {
    timeZone: 'Africa/Cairo',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getLocalized(obj, lang = 'en') {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.en || obj.ar || '';
}

export function formatPersonName(person) {
  if (!person) return '—';
  if (person.fullName) {
    const resolved = getLocalized(person.fullName);
    if (resolved && resolved.trim()) return resolved;
  }
  const n = person.name || person;
  if (n && typeof n === 'object') {
    if (n.en || n.ar) return getLocalized(n) || '—';
    return [n.first, n.second, n.third, n.last].filter(Boolean).join(' ') || '—';
  }
  return person.username || person.email || '—';
}

export function getStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (['approved', 'completed', 'active', 'issued', 'paid', 'passed', 'verified', 'accepted', 'published', 'released'].includes(s)) {
    return 'bg-success-subtle text-success';
  }
  if (['pending', 'submitted', 'under_review', 'pending_payment', 'scheduled', 'in_progress', 'booked', 'draft', 'unverified'].includes(s)) {
    return 'bg-warning-subtle text-warning';
  }
  if (['rejected', 'cancelled', 'canceled', 'failed', 'expired', 'detained', 'no_show', 'suspended', 'refunded'].includes(s)) {
    return 'bg-danger-subtle text-danger';
  }
  return 'bg-secondary-subtle text-secondary';
}

export function formatStatusLabel(status) {
  if (!status) return '—';
  return String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function generateIdempotencyKey(prefix = 'licentra') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Maps backend license class codes (e.g. CLASS_1 .. CLASS_7) to exact original Licentra class images.
 */
export const CLASS_IMAGE_MAP = {
  1: '/assets/images/classes/class1_motorcycle.png',
  2: '/assets/images/classes/class2_heavy_motorcycle.png',
  3: '/assets/images/classes/class3_private_car.png',
  4: '/assets/images/classes/class4_taxi.png',
  5: '/assets/images/classes/class5_tractor.png',
  6: '/assets/images/classes/class6_bus.png',
  7: '/assets/images/classes/class7_truck.png',
  CLASS_1: '/assets/images/classes/class1_motorcycle.png',
  CLASS_2: '/assets/images/classes/class2_heavy_motorcycle.png',
  CLASS_3: '/assets/images/classes/class3_private_car.png',
  CLASS_4: '/assets/images/classes/class4_taxi.png',
  CLASS_5: '/assets/images/classes/class5_tractor.png',
  CLASS_6: '/assets/images/classes/class6_bus.png',
  CLASS_7: '/assets/images/classes/class7_truck.png',
  'class-1': '/assets/images/classes/class1_motorcycle.png',
  'class-2': '/assets/images/classes/class2_heavy_motorcycle.png',
  'class-3': '/assets/images/classes/class3_private_car.png',
  'class-4': '/assets/images/classes/class4_taxi.png',
  'class-5': '/assets/images/classes/class5_tractor.png',
  'class-6': '/assets/images/classes/class6_bus.png',
  'class-7': '/assets/images/classes/class7_truck.png',
};

export function getClassImage(codeOrIndex) {
  if (codeOrIndex === undefined || codeOrIndex === null || codeOrIndex === '') {
    return '/assets/images/classes/class3_private_car.png';
  }
  if (CLASS_IMAGE_MAP[codeOrIndex]) return CLASS_IMAGE_MAP[codeOrIndex];
  const str = String(codeOrIndex).toUpperCase();
  if (CLASS_IMAGE_MAP[str]) return CLASS_IMAGE_MAP[str];
  for (const [k, v] of Object.entries(CLASS_IMAGE_MAP)) {
    if (str.includes(k.toUpperCase())) return v;
  }
  return '/assets/images/classes/class3_private_car.png';
}
