import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import { fetchStudent, updateStudent } from '../api/students.js';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchStudent(id);
        if (active) setStudent(data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load student');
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
    setError('');
    try {
      await updateStudent(id, values);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setServerErrors(data.errors);
      setError(data?.message || 'Failed to update student');
    }
  };

  if (loading) return <div className="state state--loading">Loading…</div>;
  if (error && !student) return <div className="alert alert--error">{error}</div>;

  return (
    <section>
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

      {error && <div className="alert alert--error">{error}</div>}

      <div className="card">
        <StudentForm
          initialValues={student}
          onSubmit={handleSubmit}
          submitLabel="Update Student"
          serverErrors={serverErrors}
        />
      </div>
    </section>
  );
}
