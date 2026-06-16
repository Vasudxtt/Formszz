import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar.jsx';
import StudentTable from '../components/StudentTable.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../components/Toast.jsx';
import { fetchStudents, deleteStudent } from '../api/students.js';
import { IconPlus, IconUsers } from '../components/icons.jsx';

const LIMIT = 10;

export default function StudentList() {
  const toast = useToast();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [target, setTarget] = useState(null); // student pending deletion
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchStudents({ search, page, limit: LIMIT });
      setStudents(data.students);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Reset to page 1 whenever the search term changes.
  const handleSearch = (term) => {
    setPage(1);
    setSearch(term);
  };

  const confirmDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await deleteStudent(target.id);
      toast.success(`${target.name} was deleted`);
      setTarget(null);
      // If we removed the last item on the page, step back a page.
      if (students.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">Manage student records, photos and admissions</p>
        </div>
        <Link to="/students/new" className="btn btn--primary">
          <IconPlus width={16} height={16} /> Add Student
        </Link>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <span className="stat-card__icon">
            <IconUsers width={20} height={20} />
          </span>
          <div>
            <div className="stat-card__value">{total}</div>
            <div className="stat-card__label">Total students</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <SearchBar value={search} onSearch={handleSearch} />
      </div>

      <StudentTable students={students} onDelete={setTarget} loading={loading} />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete student?"
        message={
          target ? (
            <>
              This will permanently remove <strong>{target.name}</strong> (
              <code>{target.admission_number}</code>) and their photo. This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </section>
  );
}
