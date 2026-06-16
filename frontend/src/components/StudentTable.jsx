import { useNavigate } from 'react-router-dom';
import { resolvePhotoUrl } from '../api/axios.js';

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
};

/**
 * Responsive table of students with edit/delete actions.
 *
 * @param {{ students: object[], onDelete: (student: object) => void, loading?: boolean }} props
 */
export default function StudentTable({ students, onDelete, loading }) {
  const navigate = useNavigate();

  if (loading) {
    return <div className="state state--loading">Loading students…</div>;
  }

  if (!students || students.length === 0) {
    return <div className="state state--empty">No students found.</div>;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Photo</th>
            <th>Admission No.</th>
            <th>Name</th>
            <th>Course</th>
            <th>Year</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Gender</th>
            <th className="table__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td data-label="Photo">
                {s.photo_url ? (
                  <img className="avatar" src={resolvePhotoUrl(s.photo_url)} alt={s.name} />
                ) : (
                  <span className="avatar avatar--placeholder">
                    {s.name?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                )}
              </td>
              <td data-label="Admission No."><code>{s.admission_number}</code></td>
              <td data-label="Name">{s.name}</td>
              <td data-label="Course">{s.course}</td>
              <td data-label="Year">{s.year}</td>
              <td data-label="Email">{s.email}</td>
              <td data-label="Mobile">{s.mobile_number}</td>
              <td data-label="Gender">{s.gender}</td>
              <td data-label="Actions" className="table__actions">
                <button
                  className="btn btn--sm btn--secondary"
                  onClick={() => navigate(`/students/${s.id}/edit`)}
                >
                  Edit
                </button>
                <button
                  className="btn btn--sm btn--danger"
                  onClick={() => onDelete(s)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { formatDate };
