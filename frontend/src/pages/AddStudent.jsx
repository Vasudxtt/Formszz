import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import { useToast } from '../components/Toast.jsx';
import { createStudent } from '../api/students.js';
import { IconChevronLeft } from '../components/icons.jsx';

export default function AddStudent() {
  const navigate = useNavigate();
  const toast = useToast();
  const [serverErrors, setServerErrors] = useState(null);

  const handleSubmit = async (values) => {
    setServerErrors(null);
    try {
      const created = await createStudent(values);
      toast.success(`${created.name} added · ${created.admission_number}`);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setServerErrors(data.errors);
      toast.error(data?.message || 'Failed to create student');
    }
  };

  return (
    <section>
      <Link to="/" className="back-link">
        <IconChevronLeft width={16} height={16} /> Back to students
      </Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Add Student</h1>
          <p className="page-subtitle">
            An admission number is generated automatically on save.
          </p>
        </div>
      </div>

      <div className="card">
        <StudentForm onSubmit={handleSubmit} submitLabel="Create Student" serverErrors={serverErrors} />
      </div>
    </section>
  );
}
