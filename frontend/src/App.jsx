import { Routes, Route, Link, Navigate } from 'react-router-dom';
import StudentList from './pages/StudentList.jsx';
import AddStudent from './pages/AddStudent.jsx';
import EditStudent from './pages/EditStudent.jsx';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="app-header__brand">
            🎓 Student Management
          </Link>
          <nav className="app-header__nav">
            <Link to="/">Students</Link>
            <Link to="/students/new" className="btn btn--primary btn--sm">
              + Add Student
            </Link>
          </nav>
        </div>
      </header>

      <main className="container app-main">
        <Routes>
          <Route path="/" element={<StudentList />} />
          <Route path="/students/new" element={<AddStudent />} />
          <Route path="/students/:id/edit" element={<EditStudent />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <div className="container">Student Management System</div>
      </footer>
    </div>
  );
}
