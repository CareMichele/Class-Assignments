import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css'
import { useState, useEffect } from 'react'
import './App.css'
import Container from 'react-bootstrap/Container';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { Navigate } from 'react-router-dom';

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
  const checkAuth = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/auth', {
        credentials: 'include'
      });

      if (res.ok) {
        const user = await res.json();
        setUser(user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setChecking(false);
    }
  };

  checkAuth();
  }, []);

  return (
    <>
    <Router>
      <Container fluid>
        {checking ? (
            <p>Loading...</p>
            ):(
          <Routes>
            <Route path="/" element={
              user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            } />
            <Route path="/login" element={
              user ? <Navigate to="/dashboard" replace /> : <Login onLoginSuccess={setUser} />
            } />
            <Route path="/dashboard" element={
              user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />
            } />
            <Route path="*" element={<h1>404 Page Not Found</h1>} />
          </Routes>
        )}
      </Container>
    </Router>
    </>)
}

export default App