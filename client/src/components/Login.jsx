import { useState } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try{
        const res = await fetch('http://localhost:3001/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ email: email, password }),
        });
        if (res.ok) {
        const response = await res.json();
        onLoginSuccess(response.user);
        } else {
        const errorData = await res.json();
        setError(errorData.message || 'Login failed. Please check your credentials.');
        }
    }catch (err) {
        setError('Network error. Please try again later.');
    }finally{
      setLoading(false);
    }
  };

  return (
  <div className="d-flex flex-column justify-content-center align-items-center vh-100">
    <div className="text-center mb-5">
      <h1 className="display-4 fw-bold text-primary">📚 Class Assignments</h1>
      <p className="lead text-muted">Assignment management system for students and teachers</p>
    </div>

    <Card style={{ width: '400px' }}>
      <Card.Body>
        <Card.Title className="text-center mb-4">Login</Card.Title>

        {error && <Alert variant="danger" className='mb-3'>{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading}/>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading}/>
          </Form.Group>
          
          <Button variant="primary" type="submit" className="w-100" disabled={loading}>
            {loading ? 'Accesso in corso...' : 'Login'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  </div>
);
}

export default Login;