export function formatCurrency(amount) {
  if (amount === null || amount === undefined || amount === '') {
    return 'Rent not entered';
  }
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Rent not entered';
  return `₹${num.toLocaleString('en-IN')}/month`;
}

export function formatPrice(amount) {
  if (amount === null || amount === undefined || amount === '') return '—';
  const num = Number(amount);
  if (Number.isNaN(num)) return '—';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function validateIndianMobile(phone) {
  if (!phone) return false;
  const clean = phone.replace(/[^0-9]/g, '');
  if (clean.length === 10) return /^[6-9]\d{9}$/.test(clean);
  if (clean.length === 12 && clean.startsWith('91')) return /^91[6-9]\d{9}$/.test(clean);
  return false;
}
