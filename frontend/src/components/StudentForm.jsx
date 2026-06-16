import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateStudentForm, GENDERS } from '../utils/validation.js';
import { resolvePhotoUrl } from '../api/axios.js';
import { initials, avatarGradient } from '../utils/avatar.js';
import { IconUpload, IconAlert, IconClose } from './icons.jsx';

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

const ErrorText = ({ children }) =>
  children ? (
    <span className="error-text">
      <IconAlert width={13} height={13} /> {children}
    </span>
  ) : null;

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
  const fileRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [photo, setPhoto] = useState(null); // File
  const [preview, setPreview] = useState(''); // existing or object-url preview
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

  const clearPhoto = () => {
    setPhoto(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      // Focus the first invalid field for quicker correction.
      const first = Object.keys(validationErrors)[0];
      document.getElementById(first)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ ...values, photo });
    } finally {
      setSubmitting(false);
    }
  };

  const cls = (name) => (errors[name] ? 'form-field has-error' : 'form-field');

  return (
    <form className="student-form" onSubmit={handleSubmit} noValidate>
      {/* Photo */}
      <div className="form-section">
        <div className="form-section__head">
          <h3 className="form-section__title">Photo</h3>
          <p className="form-section__hint">Optional · JPG, PNG, WEBP or GIF up to 5 MB</p>
        </div>
        <div className="photo-uploader">
          {preview ? (
            <img className="avatar avatar--xl" src={preview} alt="Preview" />
          ) : (
            <span
              className="avatar avatar--xl"
              style={{ background: avatarGradient(values.name || '?'), color: '#fff' }}
            >
              {initials(values.name) || '?'}
            </span>
          )}
          <div className="photo-uploader__controls">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => fileRef.current?.click()}
            >
              <IconUpload width={16} height={16} /> {preview ? 'Change photo' : 'Upload photo'}
            </button>
            {preview && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearPhoto}>
                <IconClose width={15} height={15} /> Remove
              </button>
            )}
            <input
              ref={fileRef}
              id="photo"
              name="photo"
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              hidden
            />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="form-section">
        <div className="form-section__head">
          <h3 className="form-section__title">Student details</h3>
        </div>
        <div className="form-grid">
          <div className={cls('name')}>
            <label htmlFor="name">Name *</label>
            <input id="name" name="name" value={values.name} onChange={handleChange} placeholder="e.g. Aisha Khan" />
            <ErrorText>{errors.name}</ErrorText>
          </div>

          <div className={cls('course')}>
            <label htmlFor="course">Course *</label>
            <input id="course" name="course" value={values.course} onChange={handleChange} placeholder="e.g. Computer Science" />
            <ErrorText>{errors.course}</ErrorText>
          </div>

          <div className={cls('year')}>
            <label htmlFor="year">Year *</label>
            <input id="year" name="year" type="number" min="1" max="10" value={values.year} onChange={handleChange} placeholder="1–10" />
            <ErrorText>{errors.year}</ErrorText>
          </div>

          <div className={cls('dob')}>
            <label htmlFor="dob">Date of Birth *</label>
            <input id="dob" name="dob" type="date" value={values.dob} onChange={handleChange} />
            <ErrorText>{errors.dob}</ErrorText>
          </div>

          <div className={cls('gender')}>
            <label htmlFor="gender">Gender *</label>
            <select id="gender" name="gender" value={values.gender} onChange={handleChange}>
              <option value="">Select…</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <ErrorText>{errors.gender}</ErrorText>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="form-section">
        <div className="form-section__head">
          <h3 className="form-section__title">Contact</h3>
        </div>
        <div className="form-grid">
          <div className={cls('email')}>
            <label htmlFor="email">Email *</label>
            <input id="email" name="email" type="email" value={values.email} onChange={handleChange} placeholder="name@example.com" />
            <ErrorText>{errors.email}</ErrorText>
          </div>

          <div className={cls('mobile_number')}>
            <label htmlFor="mobile_number">Mobile Number *</label>
            <input id="mobile_number" name="mobile_number" value={values.mobile_number} onChange={handleChange} placeholder="+91 98765 43210" />
            <ErrorText>{errors.mobile_number}</ErrorText>
          </div>

          <div className={`${cls('address')} form-field--full`}>
            <label htmlFor="address">Address</label>
            <textarea id="address" name="address" rows="3" value={values.address} onChange={handleChange} placeholder="Street, city, state" />
            <ErrorText>{errors.address}</ErrorText>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/')}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
