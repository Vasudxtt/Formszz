// Frontend validation — mirrors the backend rules so users get instant feedback.

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MOBILE_REGEX = /^\+?\d{7,15}$/;
export const GENDERS = ['Male', 'Female', 'Other'];

const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

/**
 * Validate the student form values.
 * @param {object} values
 * @returns {Object<string,string>} field -> error message (empty when valid)
 */
export const validateStudentForm = (values) => {
  const errors = {};

  if (isEmpty(values.name)) errors.name = 'Name is required';
  if (isEmpty(values.course)) errors.course = 'Course is required';

  if (isEmpty(values.year)) {
    errors.year = 'Year is required';
  } else {
    const n = Number(values.year);
    if (!Number.isInteger(n) || n < 1 || n > 10) {
      errors.year = 'Year must be a whole number between 1 and 10';
    }
  }

  if (isEmpty(values.dob)) {
    errors.dob = 'Date of birth is required';
  } else if (Number.isNaN(Date.parse(values.dob))) {
    errors.dob = 'Date of birth is invalid';
  }

  if (isEmpty(values.email)) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Email is invalid';
  }

  if (isEmpty(values.mobile_number)) {
    errors.mobile_number = 'Mobile number is required';
  } else if (!MOBILE_REGEX.test(values.mobile_number.trim().replace(/[\s-]/g, ''))) {
    errors.mobile_number = 'Mobile number is invalid (7-15 digits)';
  }

  if (isEmpty(values.gender)) {
    errors.gender = 'Gender is required';
  } else if (!GENDERS.includes(values.gender)) {
    errors.gender = 'Select a valid gender';
  }

  return errors;
};
