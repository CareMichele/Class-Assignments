import { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Alert, Modal, Form } from 'react-bootstrap';


function TeacherAssignment({teacherId,refreshTrigger, onAssignmentEvaluated}) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEvaluateModal, setShowEvaluateModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [score, setScore] = useState('');
  const [warning, setWarning] = useState('');

  // Load teacher's assignments
  useEffect(() => {
    if (teacherId) {
      fetchTeacherAssignments();
    }
  }, [teacherId, refreshTrigger]);

   const fetchTeacherAssignments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/teachers/${teacherId}/assignments`, {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setAssignments(data);
      } else {
        setError('Error loading assignments');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = (assignment) => {
    setSelectedAssignment(assignment);
    setScore(assignment.score || ''); // Preload score if already present
    setShowEvaluateModal(true);
  };

   const handleCloseModal = () => {
    setShowEvaluateModal(false);
    setSelectedAssignment(null);
    setScore('');
    setError('');
    setWarning('');

    fetchTeacherAssignments();
  };

  const submitEvaluation = async () => {
    if (!score || score < 0 || score > 30) {
      setError('Score must be between 0 and 30');
      return;
    }
    setLoading(true);
    setError('');
    setWarning('');
    try{
      //verify if answer is changed 
      const checkResponse = await fetch(`http://localhost:3001/api/assignments/${selectedAssignment.id}/check-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ answer: selectedAssignment.answer }), //answer that teacher is looking at
      });

      if (!checkResponse.ok) {
        throw new Error('Failed to check answer');
      }

      const checkResult = await checkResponse.json();

      if (!checkResult.isSame) {
        setWarning('⚠️ Warning: The answer has been modified while you were evaluating.');
      
        setSelectedAssignment({
          ...selectedAssignment,
          answer: checkResult.currentAnswer, // Update with the latest answer
        })

        setLoading(false);
        return;
      }

      //answer not changed
      const response = await fetch(`http://localhost:3001/api/assignments/${selectedAssignment.id}/evaluation`, {
          method: 'PUT',
          headers: {
          'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ score: parseFloat(score) }),
      });

      if (response.ok) {
          await fetchTeacherAssignments();
          setShowEvaluateModal(false);
          setSelectedAssignment(null);
          setScore('');
          setError('');
          setWarning('');

          if (onAssignmentEvaluated) {
              onAssignmentEvaluated(); // Notify parent that assignment was evaluated
          }
      } else {
          const errorData = await response.json();
          setError(errorData.message || 'Error during evaluation');
      }
    }catch (err) {
      setError('Error during evaluation. Please try again.');
    }finally{
      setLoading(false);
    }
  }


    return (
    <>
      <Card>
        <Card.Header>
          <h4>📋 Your Assignments</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          {assignments.length === 0 ? (
            <Alert variant="info">
              📝 You haven't created any assignments yet.
              <br />
              Use the form above to create one!
            </Alert>
          ) : (
            <Table responsive striped hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Group Members</th>
                  <th>Created_at</th>
                  <th>Evaluated_at</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td><strong>{assignment.id}</strong></td>
                    <td><div style={{maxWidth: '200px'}}>
                        {assignment.question}
                        </div>
                    </td>
                    <td>
                        {assignment.answer ? (
                        <div style={{ maxWidth: '150px' }}>
                          <p className="text-muted">
                           {assignment.answer}
                          </p>
                        </div>
                      ) : (
                        <Badge bg="warning">⏳ Waiting</Badge>
                      )}
                    </td>
                    <td>
                        {assignment.students && assignment.students.length > 0 ? (
                          <div>
                            {assignment.students.map(student => (
                              <Badge key={student.id} bg="primary" className="me-1">
                                {student.name} {student.surname}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted">No group members</span>
                        )}
                    </td>
                    <td>{new Date(assignment.created_at).toLocaleDateString()}</td>
                    <td>{assignment.evaluated_at ? new Date(assignment.evaluated_at).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <Badge bg={assignment.status === 'open' ? 'success' : 'secondary'}>
                        {assignment.status === 'open' ? '🟢 Open' : '🔒 Closed'}
                      </Badge>
                    </td>
                    <td>
                        {assignment.score !== null ? (
                        <Badge bg={assignment.score >=18 ? 'success':'danger'} style={{ fontSize: '1em' }}>
                          {assignment.score}/30
                        </Badge>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                        {assignment.status === 'open' && assignment.answer ? (
                            <Button 
                                variant="primary" 
                                size="sm"
                                onClick={() => handleEvaluate(assignment)}
                                >
                                📝 Evaluate
                            </Button>
                         ) : assignment.status === 'closed' ? (
                        <Badge bg="secondary">✅ Evaluated</Badge>
                        ) : (
                            <Badge bg="warning">⏳ Waiting Answer</Badge>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>


       <Modal show={showEvaluateModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>📝 Evaluate Assignment #{selectedAssignment?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAssignment && (
            <div>
              {/* Show any errors in modal */}
              {error && <Alert variant="danger">{error}</Alert>}

              {warning && <Alert variant="warning">{warning}</Alert>}

              <div className="mb-3">
                <h6>📋 Question:</h6>
                <div className="bg-light p-3 rounded border">
                  {selectedAssignment.question}
                </div>
              </div>

              {/* Show group students if available */}
              {selectedAssignment.students && selectedAssignment.students.length > 0 && (
                <div className="mb-3">
                  <h6>👥 Group:</h6>
                  <div>
                    {selectedAssignment.students.map(student => (
                      <Badge key={student.id} bg="primary" className="me-1">
                        {student.name} {student.surname}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-3">
                <h6>✏️ Students' Answer:</h6>
                <div 
                  className={`p-3 rounded border ${warning.includes('modified') ? 'bg-warning' : 'bg-light'}`}
                  style={{ 
                    maxHeight: '300px', 
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap' 
                  }}
                >
                  {selectedAssignment.answer || 'No answer provided'}
                </div>
              </div>

              <Form.Group>
                <Form.Label>
                  <strong>🎯 Score (0-30):</strong>
                </Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  max="30"
                  step="1"
                  value={score}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Allow empty string for clearing, but validate on submit
                    if (value === '' || (parseInt(value) >= 0 && parseInt(value) <= 30)) {
                      setScore(value);
                    }
                  }}
                  placeholder="Enter a score from 0 to 30"
                />
                <Form.Text className="text-muted">
                  Enter a whole number between 0 and 30
                </Form.Text>
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            ❌ Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={submitEvaluation}
            disabled={!score || score < 0 || score > 30}
          >
            ✅ Confirm Evaluation
          </Button>
        </Modal.Footer>
      </Modal>
    </>
    );
}

export default TeacherAssignment;