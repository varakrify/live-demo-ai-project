'use strict';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{10,15}$/;
const LABELS = { name: 'Name', email: 'Email', phone: 'Phone', company: 'Company' };

function validateRegistration(body) {
  const src = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const fields = {};
  const clean = {};

  for (const key of ['name', 'email', 'phone', 'company']) {
    const v = typeof src[key] === 'string' ? src[key].trim() : '';
    if (!v) fields[key] = LABELS[key] + ' is required.';
    else clean[key] = v;
  }

  if (clean.name && clean.name.length > 100) fields.name = 'Name must be 100 characters or fewer.';
  if (clean.company && clean.company.length > 100) fields.company = 'Company must be 100 characters or fewer.';

  if (clean.email && !fields.email) {
    clean.email = clean.email.toLowerCase();
    if (clean.email.length > 254 || !EMAIL_RE.test(clean.email)) fields.email = 'Enter a valid email address.';
  }
  if (clean.phone && !fields.phone) {
    const compact = clean.phone.replace(/[\s\-()]/g, '');
    if (!PHONE_RE.test(compact)) fields.phone = 'Phone must have 10-15 digits with an optional leading +.';
    else clean.phone = compact;
  }
  return { ok: Object.keys(fields).length === 0, fields, clean };
}

module.exports = { validateRegistration };
