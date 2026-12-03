// Small validation helpers shared by the controllers. Each returns an error
// message string, or null when the value is acceptable.

const CLASS_CODE = /^[0-9]{1,2}[A-Z]$/;

export function validateEmail(email) {
  if (typeof email !== 'string' || !email.trim()) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return 'Enter a valid email address.';
  return null;
}

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (password.length > 128) return 'Password is too long.';
  return null;
}

export function validateName(name, max = 100) {
  if (typeof name !== 'string' || name.trim().length < 2) {
    return 'Name must be at least 2 characters.';
  }
  if (name.trim().length > max) return 'Name is too long.';
  return null;
}

export function validateText(value, { field, min = 2, max = 300 } = {}) {
  if (typeof value !== 'string' || value.trim().length < min) {
    return `${field} must be at least ${min} characters.`;
  }
  if (value.trim().length > max) return `${field} is too long (max ${max} characters).`;
  return null;
}

export function validateInteger(value, { field, min, max }) {
  const n = Number(value);
  if (!Number.isInteger(n)) return `${field} must be a whole number.`;
  if (n < min || n > max) return `${field} must be between ${min} and ${max}.`;
  return null;
}

export function validateEnum(value, { field, values }) {
  if (!values.includes(value)) return `${field} must be one of: ${values.join(', ')}.`;
  return null;
}

export function validateDate(value, { field }) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${field} must be a date in YYYY-MM-DD format.`;
  }
  if (Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())) return `${field} is not a valid date.`;
  return null;
}

export function validateDateTime(value, { field }) {
  if (typeof value !== 'string' || !value.trim()) return `${field} is required.`;
  if (Number.isNaN(new Date(value).getTime())) return `${field} must be a valid date and time.`;
  return null;
}

export function validateClassCode(value) {
  if (typeof value !== 'string' || !CLASS_CODE.test(value)) {
    return 'Class code must look like 3A.';
  }
  return null;
}

// Collects the first error per field, or returns null when everything passed.
export function firstError(checks) {
  const details = {};
  for (const [field, message] of Object.entries(checks)) {
    if (message) details[field] = message;
  }
  return Object.keys(details).length ? details : null;
}
