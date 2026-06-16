import { Routes, Route, Link, NavLink, Navigate } from 'react-router-dom';
import StudentList from './pages/StudentList.jsx';
import AddStudent from './pages/AddStudent.jsx';
import EditStudent from './pages/EditStudent.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { IconGrad, IconPlus } from './components/icons.jsx';

export default function App() {
  return (
    <ToastProvider>
      <div className="app">
        <header className="app-header">
          <div className="container app-header__inner">
            <Link to="/" className="app-header__brand">
              <span className="app-header__logo">
                <IconGrad width={20} height={20} />
              </span>
              Student Management
            </Link>
            <nav className="app-header__nav">
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'is-active' : '')}>
                Students
              </NavLink>
              <Link to="/students/new" className="btn btn--primary btn--sm">
                <IconPlus width={16} height={16} /> Add Student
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
    </ToastProvider>
  );
}
