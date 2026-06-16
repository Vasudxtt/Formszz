import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import { useToast } from '../components/Toast.jsx';
import { fetchStudent, updateStudent } from '../api/students.js';
import { IconChevronLeft } from '../components/icons.jsx';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [serverErrors, setServerErrors] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await fetchStudent(id);
        if (active) setStudent(data);
      } catch (err) {
        if (active) setLoadError(err.response?.data?.message || 'Failed to load student');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (values) => {
    setServerErrors(null);
    try {
      const updated = await updateStudent(id, values);
      toast.success(`${updated.name} updated`);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setServerErrors(data.errors);
      toast.error(data?.message || 'Failed to update student');
    }
  };

  return (
    <section>
      <Link to="/" className="back-link">
        <IconChevronLeft width={16} height={16} /> Back to students
      </Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Edit Student</h1>
          {student && (
            <p className="page-subtitle">
              Admission No: <code>{student.admission_number}</code>{' '}
              <span className="hint">(auto-generated, cannot be changed)</span>
            </p>
          )}
        </div>
      </div>

      {loading && <div className="card state state--loading">Loading…</div>}

      {!loading && loadError && <div className="alert alert--error">{loadError}</div>}

      {!loading && student && (
        <div className="card">
          <StudentForm
            initialValues={student}
            onSubmit={handleSubmit}
            submitLabel="Update Student"
            serverErrors={serverErrors}
          />
        </div>
      )}
    </section>
  );
}
