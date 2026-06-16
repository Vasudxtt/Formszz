import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar.jsx';
import StudentTable from '../components/StudentTable.jsx';
import Pagination from '../components/Pagination.jsx';
import { fetchStudents, deleteStudent } from '../api/students.js';

const LIMIT = 10;

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStudents({ search, page, limit: LIMIT });
      setStudents(data.students);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Reset to page 1 whenever the search term changes.
  const handleSearch = (term) => {
    setPage(1);
    setSearch(term);
  };

  const handleDelete = async (student) => {
    const ok = window.confirm(
      `Delete ${student.name} (${student.admission_number})? This cannot be undone.`
    );
    if (!ok) return;
    try {
      await deleteStudent(student.id);
      // If we removed the last item on the page, step back a page.
      if (students.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        load();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete student');
    }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{total} total</p>
        </div>
        <Link to="/students/new" className="btn btn--primary">
          + Add Student
        </Link>
      </div>

      <SearchBar value={search} onSearch={handleSearch} />

      {error && <div className="alert alert--error">{error}</div>}

      <StudentTable students={students} onDelete={handleDelete} loading={loading} />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
