import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const LoginPage = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      if (isRegisterMode) {
        const response = await fetch(`${API_URL}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });

        const data = await response.json();
        if (!response.ok) {
          setError(data.message || 'Registration failed');
          return;
        }

        setMessage('Registration successful. Please log in.');
        setIsRegisterMode(false);
        setPassword('');
      } else {
        const response = await fetch(`${API_URL}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        if (!response.ok) {
          setError(data.message || 'Invalid credentials');
          return;
        }

        login(data.customer, data.token);
        if (data.customer?.role === 'agent') {
          navigate('/agent');
        } else {
          navigate('/my-parcels');
        }
      }
    } catch (err) {
      setError('Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '440px' }}>
      <div className="card">
        <h2>{isRegisterMode ? 'Register Customer' : 'Login to SwiftParcel'}</h2>

        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Please wait...' : isRegisterMode ? 'Register' : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: '16px', fontSize: '14px' }}>
          {isRegisterMode ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsRegisterMode(false);
                  setError('');
                  setMessage('');
                }}
              >
                Login
              </button>
            </span>
          ) : (
            <span>
              New customer?{' '}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsRegisterMode(true);
                  setError('');
                  setMessage('');
                }}
              >
                Register
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
