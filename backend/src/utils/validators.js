// Shared validation primitives used by the backend validation middleware.

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Accepts optional leading + and 7-15 digits (E.164-ish, loose).
export const MOBILE_REGEX = /^\+?\d{7,15}$/;

export const GENDERS = ['Male', 'Female', 'Other'];

export const isNonEmpty = (value) =>
  value !== undefined && value !== null && String(value).trim() !== '';

export const isValidEmail = (value) => EMAIL_REGEX.test(String(value).trim());

export const isValidMobile = (value) =>
  MOBILE_REGEX.test(String(value).trim().replace(/[\s-]/g, ''));

export const isValidDate = (value) => !Number.isNaN(Date.parse(value));

export const isValidYear = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 10;
};

/**
 * Validate a student payload.
 * @param {object} data
 * @returns {{ valid: boolean, errors: Object<string,string> }}
 */
export const validateStudent = (data) => {
  const errors = {};

  if (!isNonEmpty(data.name)) errors.name = 'Name is required';
  if (!isNonEmpty(data.course)) errors.course = 'Course is required';

  if (!isNonEmpty(data.year)) {
    errors.year = 'Year is required';
  } else if (!isValidYear(data.year)) {
    errors.year = 'Year must be a whole number between 1 and 10';
  }

  if (!isNonEmpty(data.dob)) {
    errors.dob = 'Date of birth is required';
  } else if (!isValidDate(data.dob)) {
    errors.dob = 'Date of birth is invalid';
  }

  if (!isNonEmpty(data.email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Email is invalid';
  }

  if (!isNonEmpty(data.mobile_number)) {
    errors.mobile_number = 'Mobile number is required';
  } else if (!isValidMobile(data.mobile_number)) {
    errors.mobile_number = 'Mobile number is invalid (7-15 digits)';
  }

  if (!isNonEmpty(data.gender)) {
    errors.gender = 'Gender is required';
  } else if (!GENDERS.includes(data.gender)) {
    errors.gender = `Gender must be one of: ${GENDERS.join(', ')}`;
  }

  // address and photo are optional per the schema.

  return { valid: Object.keys(errors).length === 0, errors };
};
