import { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Alert, Modal, Form } from 'react-bootstrap';


function TeacherAssignment({teacherId,refreshTrigger, onAssignmentEvaluated}) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEvaluateModal, setShowEvaluateModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [score, setScore] = useState('');

  // Carica gli assignment del teacher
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
        setError('Errore nel caricamento degli assignment');
      }
    } catch (err) {
      setError('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = (assignment) => {
    setSelectedAssignment(assignment);
    setScore(assignment.score || ''); // Precarica il punteggio se già presente
    setShowEvaluateModal(true);
  };

   const handleCloseModal = () => {
    setShowEvaluateModal(false);
    setSelectedAssignment(null);
    setScore('');
    setError('');
  };

  const submitEvaluation = async () => {
    if (!score || score < 0 || score > 30) {
      setError('Il voto deve essere tra 0 e 30');
      return;
    }
    try{
        console.log('🔥 Valutando assignment:', selectedAssignment.id, 'con voto:', score);
        const response = await fetch(`http://localhost:3001/api/assignments/${selectedAssignment.id}/evaluate`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ score: parseFloat(score) }),
        });

        if (response.ok) {
            console.log('✅ Valutazione completata, aggiornando lista...');
            await fetchTeacherAssignments();
            setShowEvaluateModal(false);
            setSelectedAssignment(null);
            setScore('');
            setError('');

            console.log('🔔 Chiamando onAssignmentEvaluated...');
            if (onAssignmentEvaluated) {
                onAssignmentEvaluated(); // Notifica il genitore che l'assegnamento è stato valutato
            }
        } else {
            const errorData = await response.json();
            setError(errorData.message || 'Errore durante la valutazione');
        }
    }catch (err) {
      console.error('❌ Errore durante la valutazione:', err);
      setError('Errore durante la valutazione. Riprova più tardi.');
    }
  }


    return (
    <>
      <Card>
        <Card.Header>
          <h4>📋 I tuoi Assignment</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          {assignments.length === 0 ? (
            <Alert variant="info">
              📝 Non hai ancora creato nessun assignment.
              <br />
              Utilizza il form sopra per crearne uno!
            </Alert>
          ) : (
            <Table responsive striped hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Created_at</th>
                  <th>Evaluated_at</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td>{assignment.id}</td>
                    <td><div style={{maxWidth: '200px'}}>
                        {assignment.question.length > 50 
                            ? `${assignment.question.substring(0, 50)}...`
                            : assignment.question
                        }
                        </div>
                    </td>
                    <td>
                        {assignment.answer ? (
                        <div style={{ maxWidth: '150px' }}>
                          <p className="text-muted">
                            {assignment.answer.length > 30 
                              ? `${assignment.answer.substring(0, 30)}...`
                              : assignment.answer
                            }
                          </p>
                        </div>
                      ) : (
                        <Badge bg="warning">⏳ In attesa</Badge>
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
                        <Badge bg="success" style={{ fontSize: '1em' }}>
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
                                📝 Valuta
                            </Button>
                         ) : assignment.status === 'closed' ? (
                        <Badge bg="secondary">✅ Valutato</Badge>
                        ) : (
                            <Badge bg="warning">⏳ Attesa risposta</Badge>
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
          <Modal.Title>📝 Valuta Assignment #{selectedAssignment?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAssignment && (
            <div>
              {/* Mostra eventuali errori nel modal */}
              {error && <Alert variant="danger">{error}</Alert>}

              <div className="mb-3">
                <h6>📋 Domanda:</h6>
                <div className="bg-light p-3 rounded border">
                  {selectedAssignment.question}
                </div>
              </div>

              {/* Mostra studenti del gruppo se disponibili */}
              {selectedAssignment.students && selectedAssignment.students.length > 0 && (
                <div className="mb-3">
                  <h6>👥 Gruppo:</h6>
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
                <h6>✏️ Risposta degli studenti:</h6>
                <div 
                  className="bg-light p-3 rounded border" 
                  style={{ 
                    maxHeight: '300px', 
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap' 
                  }}
                >
                  {selectedAssignment.answer || 'Nessuna risposta fornita'}
                </div>
              </div>

              <Form.Group>
                <Form.Label>
                  <strong>🎯 Voto (0-30):</strong>
                </Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  max="30"
                  step="0.5"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="Inserisci un voto da 0 a 30"
                />
                <Form.Text className="text-muted">
                  Puoi inserire anche mezzi voti (es: 25.5)
                </Form.Text>
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            ❌ Annulla
          </Button>
          <Button 
            variant="success" 
            onClick={submitEvaluation}
            disabled={!score || score < 0 || score > 30}
          >
            ✅ Conferma Valutazione
          </Button>
        </Modal.Footer>
      </Modal>
    </>
    );
}

export default TeacherAssignment;