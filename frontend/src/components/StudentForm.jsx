import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateStudentForm, GENDERS } from '../utils/validation.js';
import { resolvePhotoUrl } from '../api/axios.js';

const EMPTY = {
  name: '',
  course: '',
  year: '',
  dob: '',
  email: '',
  mobile_number: '',
  gender: '',
  address: '',
};

// Normalize a date value to yyyy-mm-dd for <input type="date">.
// If already a date-only string, use it directly; otherwise derive from local
// calendar components to avoid timezone-induced off-by-one-day shifts.
const toDateInput = (value) => {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * Reusable create/edit student form with photo upload.
 *
 * @param {{
 *   initialValues?: object,
 *   onSubmit: (values) => Promise<void>,
 *   submitLabel?: string,
 *   serverErrors?: Object<string,string>,
 * }} props
 */
export default function StudentForm({ initialValues, onSubmit, submitLabel = 'Save', serverErrors }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [photo, setPhoto] = useState(null); // File
  const [preview, setPreview] = useState(''); // existing photo URL
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Hydrate when editing.
  useEffect(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name || '',
        course: initialValues.course || '',
        year: initialValues.year ?? '',
        dob: toDateInput(initialValues.dob),
        email: initialValues.email || '',
        mobile_number: initialValues.mobile_number || '',
        gender: initialValues.gender || '',
        address: initialValues.address || '',
      });
      setPreview(resolvePhotoUrl(initialValues.photo_url));
    }
  }, [initialValues]);

  // Merge server-side validation errors when they arrive.
  useEffect(() => {
    if (serverErrors) setErrors((prev) => ({ ...prev, ...serverErrors }));
  }, [serverErrors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({ ...values, photo });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => (errors[name] ? 'form-field has-error' : 'form-field');

  return (
    <form className="student-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className={field('name')}>
          <label htmlFor="name">Name *</label>
          <input id="name" name="name" value={values.name} onChange={handleChange} />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className={field('course')}>
          <label htmlFor="course">Course *</label>
          <input id="course" name="course" value={values.course} onChange={handleChange} />
          {errors.course && <span className="error-text">{errors.course}</span>}
        </div>

        <div className={field('year')}>
          <label htmlFor="year">Year *</label>
          <input
            id="year"
            name="year"
            type="number"
            min="1"
            max="10"
            value={values.year}
            onChange={handleChange}
          />
          {errors.year && <span className="error-text">{errors.year}</span>}
        </div>

        <div className={field('dob')}>
          <label htmlFor="dob">Date of Birth *</label>
          <input id="dob" name="dob" type="date" value={values.dob} onChange={handleChange} />
          {errors.dob && <span className="error-text">{errors.dob}</span>}
        </div>

        <div className={field('email')}>
          <label htmlFor="email">Email *</label>
          <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className={field('mobile_number')}>
          <label htmlFor="mobile_number">Mobile Number *</label>
          <input
            id="mobile_number"
            name="mobile_number"
            value={values.mobile_number}
            onChange={handleChange}
          />
          {errors.mobile_number && <span className="error-text">{errors.mobile_number}</span>}
        </div>

        <div className={field('gender')}>
          <label htmlFor="gender">Gender *</label>
          <select id="gender" name="gender" value={values.gender} onChange={handleChange}>
            <option value="">Select…</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          {errors.gender && <span className="error-text">{errors.gender}</span>}
        </div>

        <div className={`${field('address')} form-field--full`}>
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            rows="3"
            value={values.address}
            onChange={handleChange}
          />
          {errors.address && <span className="error-text">{errors.address}</span>}
        </div>

        <div className="form-field form-field--full">
          <label htmlFor="photo">Student Photo</label>
          <div className="photo-row">
            {preview ? (
              <img className="avatar avatar--lg" src={preview} alt="Preview" />
            ) : (
              <span className="avatar avatar--lg avatar--placeholder">?</span>
            )}
            <input id="photo" name="photo" type="file" accept="image/*" onChange={handlePhoto} />
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn--secondary" onClick={() => navigate('/')}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
