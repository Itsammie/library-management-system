import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { count, resetToGuestOnLogout } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    resetToGuestOnLogout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Library Catalog
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className="nav-link">
            Catalog
          </Link>
          <Link to="/book-space" className="nav-link">
            Book a Space
          </Link>
          <Link to="/reading-list" className="nav-link">
            Reading List ({count})
          </Link>

          {token && user?.role === 'LIBRARIAN' && (
            <>
              <Link to="/admin/borrow-requests" className="nav-link">
                Admin: Requests
              </Link>
              <Link to="/admin/bookings" className="nav-link">
                Admin: Bookings
              </Link>
            </>
          )}

          {token ? (
            <>
              {user?.name && <span className="nav-user">Hi, {user.name}</span>}
              <button type="button" className="btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: 0 }}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}