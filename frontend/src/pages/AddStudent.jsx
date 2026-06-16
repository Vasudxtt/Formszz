import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import { createStudent } from '../api/students.js';

export default function AddStudent() {
  const navigate = useNavigate();
  const [serverErrors, setServerErrors] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (values) => {
    setServerErrors(null);
    setError('');
    try {
      await createStudent(values);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setServerErrors(data.errors);
      setError(data?.message || 'Failed to create student');
    }
  };

  return (
    <section>
      <div className="page-head">
        <h1 className="page-title">Add Student</h1>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      <div className="card">
        <StudentForm onSubmit={handleSubmit} submitLabel="Create Student" serverErrors={serverErrors} />
      </div>
    </section>
  );
}
