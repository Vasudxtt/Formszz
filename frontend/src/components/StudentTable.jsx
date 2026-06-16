import { useNavigate } from 'react-router-dom';
import { resolvePhotoUrl } from '../api/axios.js';
import { initials, avatarGradient } from '../utils/avatar.js';
import { IconEdit, IconTrash, IconUsers } from './icons.jsx';

const genderClass = (g) => {
  const key = String(g).toLowerCase();
  if (key === 'male') return 'badge badge--blue';
  if (key === 'female') return 'badge badge--pink';
  return 'badge badge--violet';
};

const Avatar = ({ student }) =>
  student.photo_url ? (
    <img className="avatar" src={resolvePhotoUrl(student.photo_url)} alt={student.name} />
  ) : (
    <span className="avatar" style={{ background: avatarGradient(student.name), color: '#fff' }}>
      {initials(student.name)}
    </span>
  );

const SkeletonRows = ({ rows = 6 }) =>
  Array.from({ length: rows }).map((_, i) => (
    <tr key={i} className="skeleton-row">
      <td><span className="sk sk--avatar" /></td>
      <td><span className="sk sk--pill" /></td>
      <td><span className="sk sk--text" /></td>
      <td><span className="sk sk--text" /></td>
      <td><span className="sk sk--badge" /></td>
      <td><span className="sk sk--text sk--wide" /></td>
      <td><span className="sk sk--text" /></td>
      <td><span className="sk sk--badge" /></td>
      <td><span className="sk sk--actions" /></td>
    </tr>
  ));

/**
 * Responsive table of students with edit/delete actions.
 *
 * @param {{ students: object[], onDelete: (student) => void, loading?: boolean }} props
 */
export default function StudentTable({ students, onDelete, loading }) {
  const navigate = useNavigate();

  const showEmpty = !loading && (!students || students.length === 0);

  return (
    <div className="table-card">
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
            {loading && <SkeletonRows />}

            {!loading &&
              students.map((s) => (
                <tr key={s.id}>
                  <td data-label="Photo">
                    <Avatar student={s} />
                  </td>
                  <td data-label="Admission No.">
                    <span className="adm-pill">{s.admission_number}</span>
                  </td>
                  <td data-label="Name" className="cell-name">{s.name}</td>
                  <td data-label="Course">{s.course}</td>
                  <td data-label="Year">
                    <span className="badge badge--neutral">Year {s.year}</span>
                  </td>
                  <td data-label="Email" className="cell-muted">{s.email}</td>
                  <td data-label="Mobile" className="cell-muted">{s.mobile_number}</td>
                  <td data-label="Gender">
                    <span className={genderClass(s.gender)}>{s.gender}</span>
                  </td>
                  <td data-label="Actions" className="table__actions">
                    <button
                      className="icon-btn"
                      title="Edit"
                      aria-label={`Edit ${s.name}`}
                      onClick={() => navigate(`/students/${s.id}/edit`)}
                    >
                      <IconEdit width={16} height={16} />
                    </button>
                    <button
                      className="icon-btn icon-btn--danger"
                      title="Delete"
                      aria-label={`Delete ${s.name}`}
                      onClick={() => onDelete(s)}
                    >
                      <IconTrash width={16} height={16} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showEmpty && (
        <div className="empty">
          <span className="empty__icon">
            <IconUsers width={28} height={28} />
          </span>
          <h3 className="empty__title">No students found</h3>
          <p className="empty__text">
            Try a different search, or add your first student to get started.
          </p>
        </div>
      )}
    </div>
  );
}
