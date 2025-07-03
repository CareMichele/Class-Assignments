import { useState } from 'react';
import { Form, Button, Card, Alert, InputGroup } from 'react-bootstrap';


function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try{
        const res = await fetch('http://localhost:3001/api/auth/login', {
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
        <Card.Title className="text-center mb-4">Sign in to your account</Card.Title>

        {error && <Alert variant="danger" className='mb-3'>{error}</Alert>}

        <Form onSubmit={handleSubmit} className='text-start'>
          <Form.Group className="mb-3">
            <Form.Label className='fw-bold'>Email</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading}/>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label className='fw-bold'>Password</Form.Label>
            <InputGroup>
                <Form.Control type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading}/>
                <Button variant='outline-secondary' onClick={() => setShowPassword(!showPassword)}>
                 {showPassword ? '🙈' : '👁️'}
                </Button>
            </InputGroup>
            
          </Form.Group>
          
          <Button variant="primary" type="submit" className="w-100" disabled={loading}>
            {loading ? 'Logging in...' : 'Sign In'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  </div>
);
}

export default Login;