import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div>
        <strong style={{ marginRight: '24px' }}>SwiftParcel</strong>
        {!token && <Link to="/">Login</Link>}
        {token && role !== 'agent' && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}
        {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      </div>

      <div>
        {token && (
          <>
            <span style={{ marginRight: '12px', fontSize: '14px', color: '#cbd5e1' }}>
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
