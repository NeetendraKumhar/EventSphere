import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Events from './pages/Events';
import Auth from './pages/Auth';
import MyTickets from './pages/MyTickets';
import Admin from './pages/Admin';

function Guard({ children, admin }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted">Loading…</p>;
  if (!user) return <Navigate to="/login" />;
  if (admin && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">EventSphere</Link>
        <nav>
          <Link to="/">Events</Link>
          {user && <Link to="/tickets">My tickets</Link>}
          {user?.role === 'admin' && <Link to="/admin">Manage</Link>}
          {user ? <button className="link" onClick={logout}>Log out ({user.name.split(' ')[0]})</button>
                : <><Link to="/login">Log in</Link><Link to="/signup" className="btn">Sign up</Link></>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Events />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/tickets" element={<Guard><MyTickets /></Guard>} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        </Routes>
      </main>
    </>
  );
}
