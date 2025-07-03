import { useState, useEffect } from 'react';
import { Table, Alert, Button, Form, Card } from 'react-bootstrap';

function ClassStatus({ teacherId, refreshTrigger }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name', 'total', 'average'

  useEffect(() => {
    console.log('🔄 ClassStatus useEffect triggered, refreshTrigger:', refreshTrigger);
    fetchClassStatus();
  }, [teacherId, refreshTrigger]); // ADD refreshTrigger

  const fetchClassStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/teachers/${teacherId}/class-status`, {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      } else {
        setError('Error loading class status');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (sortType) => {
    setSortBy(sortType);
  };

  const sortedStudents = [...students].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'total':
        let tot = (b.open_assignments + b.closed_assignments) - (a.open_assignments + a.closed_assignments);
        if (tot === 0 ){
          return a.name.localeCompare(b.name); // If total is the same, sort by name
        }
        return tot;
      case 'average':
        let avg = (b.average_score || 0) - (a.average_score || 0);
        if (avg === 0 ){
          return a.name.localeCompare(b.name); // If average is the same, sort by name
        }
        return avg;
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="text-center">
        <p>Loading class status...</p>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div>
      <Card>
        <Card.Header>
          <h4>📊 Status of the class</h4>
        </Card.Header>
        <Card.Body className="d-flex justify-content-center align-items-center">
        <div className="d-flex gap-2">
          <Button 
            variant={sortBy === 'name' ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => handleSort('name')}
          >
            📝 Name
          </Button>
          <Button 
            variant={sortBy === 'total' ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => handleSort('total')}
          >
            📋 Total Assignment
          </Button>
          <Button 
            variant={sortBy === 'average' ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => handleSort('average')}
          >
            ⭐ Average Marks
          </Button>
        </div>
        </Card.Body>
      </Card>

      {students.length === 0 ? (
        <Alert variant="info">
          📝 Nessuno studente ha ancora assignment da questo teacher
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>#</th>
              <th>👤 Student</th>
              <th>📂 Open Assignments</th>
              <th>✅ Closed Assignments</th>
              <th>📊 Total</th>
              <th>⭐ Average Score</th>
            </tr>
          </thead>
          <tbody>
            {sortedStudents.map((student, index) => (
              <tr key={student.id}>
                <td>{index + 1}</td>
                <td>
                  <strong>{student.name} {student.surname}</strong>
                  <br/>
                  <small className="text-muted">{student.email}</small>
                </td>
                <td>
                  <span className="badge bg-warning">
                    {student.open_assignments}
                  </span>
                </td>
                <td>
                  <span className="badge bg-success">
                    {student.closed_assignments}
                  </span>
                </td>
                <td>
                  <span className="badge bg-info">
                    {student.open_assignments + student.closed_assignments}
                  </span>
                </td>
                <td>
                 {typeof student.average_score === 'number' ? (
                    <span className="badge bg-primary">
                        {student.average_score.toFixed(2)}/30
                    </span>
                    ) : (
                    <span className="text-muted">N/A</span>
                    )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}

export default ClassStatus;
