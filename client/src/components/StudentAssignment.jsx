import { useState, useEffect, Fragment } from 'react';
import { Table, Button, Badge, Alert, Form, Card, Row, Col } from 'react-bootstrap';

function StudentAssignment({ studentId, refreshTrigger }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedAssignment, setExpandedAssignment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [averageScore, setAverageScore] = useState(null);
  const [closedAssignments, setClosedAssignments] = useState([]); // For closed assignments

  // Load assignments when component mounts
  useEffect(() => {
    fetchStudentAssignments();
    fetchStudentScore();
  }, [studentId, refreshTrigger]);

  const fetchStudentAssignments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/students/${studentId}/assignments`, {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setAssignments(data);

        const initialAnswers = {};
        data.forEach(a => {
          if (a.answer) {
            initialAnswers[a.id] = a.answer; // Preload answer if already present
          }
        });
        setAnswers(initialAnswers); // Initialize answers state
      } else {
        setError('Error loading assignments');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentScore = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/students/${studentId}/scores`, {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setClosedAssignments(data.assignments);
        setAverageScore(data.averageScore);
      } else {
        console.error('Error loading scores');
      }
    } catch (err) {
      console.error('Connection error for scores');
    }
  };

  const handleAnswer = (assignmentId) => () => {
    if(expandedAssignment === assignmentId) {
      setExpandedAssignment(null); // Close assignment if already open
    }else{
      setExpandedAssignment(assignmentId); // Open form to answer
    }
  };

  //handle text change in textarea
  const handleAnswerChange = (assignmentId, answer) => {
    setAnswers(prevAnswers => ({
      ...prevAnswers,
      [assignmentId]: answer
    }));
  };
  
  const handleSubmitAnswer = async (assignmentId) => {
    const answer = answers[assignmentId];
    if (!answer || answer.trim() === '') {
      setError('Answer cannot be empty');
      return;
    }
    try{
      const response = await fetch(`http://localhost:3001/api/assignments/${assignmentId}/answer`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ answer }),
      });
      if (response.ok) {
        setExpandedAssignment(null); // Close form after submission
        const data = await response.json();
        /*
        Copy all old answers (...prevAnswers)
        Override only the answer associated with assignmentId, setting it to empty string ''
        */ 
        setAnswers(prevAnswers => ({
          ...prevAnswers,
          [assignmentId]: '' // Reset answer after submission
        }));
        fetchStudentAssignments(); // Reload assignments to show updated state
        fetchStudentScore(); // Refresh scores
      } else {
        const errorData = await response.json();

        if(response.status === 409) {
          setError('⚠️ This assignment has been closed and no longer accepts answers');
          fetchStudentAssignments(); 
        }else{
            setError(errorData.message || 'Error during answer submission');
        }
      }
    }catch (err){
      console.error('Error during answer submission:', err);
      setError('Connection error. Please try again.');
    }
  };

  return (
    <div>
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Header>
          <h4>📊 Your Scores and Average</h4>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <h5>
                🎯 Overall Average: {' '}
                {averageScore !== null ? (
                  <Badge bg="primary" style={{ fontSize: '1.2em' }}>
                    {averageScore}/30
                  </Badge>
                ) : (
                  <Badge bg="secondary">No scores</Badge>
                )}
              </h5>
            </Col>
            <Col md={6}>
              <h5>
                📋 Evaluated Assignments: {' '}
                <Badge bg="success">{closedAssignments.length}</Badge>
              </h5>
            </Col>
          </Row>

          {closedAssignments.length > 0 && (
            <div className="mt-3">
              <h6 className='text-start d-block fw-bold'>Score Details:</h6>
              <Table responsive striped hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Question</th>
                    <th>Final Answer</th>
                    <th>Group</th>
                    <th>Score</th>
                    <th>Evaluation Date</th>
                  </tr>
                </thead>
                <tbody>
                  {closedAssignments.map(assignment => (
                    <tr key={assignment.id}>
                      <td><strong>{assignment.id}</strong></td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ maxWidth: '200px', margin: '0 auto' }}>
                          {assignment.question}
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ maxWidth: '200px', margin: '0 auto' }} className="text-muted">
                          {assignment.answer}
                        </div>
                      </td>
                      <td>
                        <Badge bg="light" text="primary" className="border border-primary">
                          {assignment.group_size} students
                        </Badge>
                      </td>
                      <td>
                        <Badge 
                          bg={assignment.score >= 18 ? 'success' : 'danger'} 
                          style={{ fontSize: '1em' }}
                        >
                          {assignment.score}/30
                        </Badge>
                      </td>
                      <td>
                        <small>
                          {new Date(assignment.evaluated_at).toLocaleDateString('it-IT')}
                        </small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
      
      <Card>
        <Card.Header>
          <h4>📝 Open Assignments</h4>
        </Card.Header>
        <Card.Body>
      {assignments.length === 0 ? (
        <Alert variant="info">
          🎉 You have no open assignments at the moment!
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>ID</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Group</th>
                  <th>Created</th>
                  <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
                  <Fragment key={assignment.id}>
                    <tr>
                      <td><strong>#{assignment.id}</strong></td>
                       <td style={{ textAlign: 'center' }}>
                        <div style={{ maxWidth: '200px', margin: '0 auto' }}>
                          {assignment.question}
                        </div>
                      </td>
                      <td>
                        {assignment.answer ? (
                          <Badge bg="success">✅ Answered</Badge>
                        ) : (
                          <Badge bg="warning">⏳ To answer</Badge>
                        )}
                      </td>
                      <td>
                        <Badge bg="light" text="primary" className="border border-primary">
                          {assignment.group_size || 0} students
                        </Badge>
                      </td>
                      <td>
                        <small>{new Date(assignment.created_at).toLocaleDateString('it-IT')}</small>
                      </td>
                      <td>
                        <Button 
                          variant={assignment.answer ? "outline-primary" : "primary"}
                          size="sm"
                          onClick={handleAnswer(assignment.id)}
                        >
                          {assignment.answer ? "✏️ Edit" : "✍️ Answer"}
                        </Button>
                      </td>
                    </tr>

              {/*expandable row*/} 
              {expandedAssignment === assignment.id && (
                <tr>
                  <td colSpan="6" className="bg-light">
                    <div className="p-3">
                      <h5>Answer the Assignment</h5>
                      <Form.Group className="mb-3">
                          <Form.Control
                            as="textarea"
                            rows={4}
                            placeholder="Write your answer here..."
                            value={answers[assignment.id] || ''}
                            onChange={(e) => handleAnswerChange(assignment.id, e.target.value)}
                          />
                        </Form.Group>
                        <div className="d-flex gap-2">
                          <Button 
                            variant="success" 
                            onClick={() => handleSubmitAnswer(assignment.id)}
                            disabled={!answers[assignment.id] || answers[assignment.id].trim() === ''}
                          >
                            🚀 Submit Answer
                          </Button>
                          <Button 
                            variant="outline-secondary" 
                            onClick={() => setExpandedAssignment(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                    </div>
                  </td>
                </tr>
              )}
              </Fragment>
            ))}
          </tbody>
        </Table>
      )}
      </Card.Body>
      </Card>
    </div>
  );
}

export default StudentAssignment;
