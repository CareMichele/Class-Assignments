import { useState, useEffect } from 'react';
import { Card, Form, Button, Alert, Badge, Row, Col, Modal } from 'react-bootstrap';

function CreateAssignment({ teacherId, onAssignmentCreated }) {
  const [question, setQuestion] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false); // 👈 Stato per il modal

  // Carica tutti gli studenti disponibili
  useEffect(() => {
    fetchAllStudents();
  }, []);

  const fetchAllStudents = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/students', {
        credentials: 'include'
      });

      if (response.ok) {
        const students = await response.json();
        setAllStudents(students);
      } else {
        setError('Errore nel caricamento degli studenti');
      }
    } catch (err) {
      setError('Errore di connessione');
    }
  };

  const handleStudentToggle = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        if (prev.length >= 6) {
          setError('Puoi selezionare massimo 6 studenti per gruppo');
          return prev;
        }
        return [...prev, studentId]; //aggiunge studente se ce ne sono meno di 6
      }
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validazioni
    if (!question.trim()) {
      setError('La domanda è obbligatoria');
      return;
    }

    if (selectedStudents.length < 2) {
      setError('Devi selezionare almeno 2 studenti per il gruppo');
      return;
    }

    if (selectedStudents.length > 6) {
      setError('Puoi selezionare massimo 6 studenti per il gruppo');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          question: question.trim(),
          studentIds: selectedStudents,
          teacherId: teacherId,
          status: 'open'
        }),
      });

      if (response.ok) {
        const newAssignment = await response.json();
        setSuccess('Assignment creato con successo!');
        
        // Reset form
        setQuestion('');
        setSelectedStudents([]);
        
        if (onAssignmentCreated) {
          onAssignmentCreated(newAssignment);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nella creazione dell\'assignment');
      }
    } catch (err) {
      setError('Errore di connessione durante la creazione');
    } finally {
      setLoading(false);
    }
  };

  // 👈 Gestisce l'apertura del modal
  const handleOpenModal = () => {
    setShowModal(true);
    setError(''); // Reset errori
  };

  // 👈 Gestisce la chiusura del modal
  const handleCloseModal = () => {
    setShowModal(false);
    setError('');
  };

  // 👈 Conferma selezione studenti e chiude modal
  const handleConfirmGroup = async () => {
    if (selectedStudents.length < 2) {
      setError('Devi selezionare almeno 2 studenti per il gruppo');
      return;
    }
    try{
        const response = await fetch(`http://localhost:3001/api/teachers/${teacherId}/validate-group`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                studentIds: selectedStudents
            })
        });
        if (response.ok) {
            const result = await response.json();
            if (result.valid) {
                setShowModal(false);
                setError('');
            }
            else{
                setError(result.message || 'Alcuni studenti hanno già collaborato troppo spesso insieme');
            }
        }else{
            const errorData = await response.json();
            setError(errorData.message || 'Errore nella conferma del gruppo');
        }
    }catch (err) {
      setError('Errore nella conferma del gruppo');
    }
  };

  return (
    <>
      <Card className="mb-4">
        <Card.Header>
          <h4>➕ Create New Assignment</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            {/* Debug info */}
            <div className="mb-2 small text-muted">
              Debug: Question={question.length} chars, Students={selectedStudents.length}, Loading={loading.toString()}
            </div>
            
            {/* Campo domanda */}
            <Form.Group className="mb-3">
              <Form.Label>Question of Assignment *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Insert here the question for the assignment..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={loading}
                required
              />
            </Form.Group>

            {/* Gruppo selezionato */}
            <Form.Group className="mb-3">
              <Form.Label>Selected Group</Form.Label>
              <div className="d-flex align-items-center gap-3">
                <Button 
                  variant="outline-primary" 
                  onClick={handleOpenModal}
                  disabled={loading}
                >
                  👥 {selectedStudents.length === 0 ? 'Select Students' : `Edit Group (${selectedStudents.length})`}
                </Button>
                
                {selectedStudents.length > 0 && (
                  <div>
                    {selectedStudents.map(studentId => {
                      const student = allStudents.find(s => s.id === studentId);
                      return (
                        <Badge 
                          key={studentId} 
                          bg="primary" 
                          className="me-1"
                          style={{ fontSize: '0.85em' }}
                        >
                          {student?.name} {student?.surname}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            </Form.Group>

            {/* Pulsanti */}
            <div className="d-flex gap-2">
              <Button 
                type="submit" 
                variant="success"
                disabled={loading || selectedStudents.length < 2 || !question.trim()}
              >
                {loading ? '🔄 Creating...' : '✅ Create Assignment'}
              </Button>
              
              <Button 
                type="button" 
                variant="outline-secondary"
                onClick={() => {
                  setQuestion('');
                  setSelectedStudents([]);
                  setError('');
                  setSuccess('');
                }}
                disabled={loading}
              >
                🗑️ Reset
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* 👈 Modal per selezione studenti */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>👥 Select Students for Group</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <div className="mb-3">
            <strong>Selected: {selectedStudents.length}/6</strong>
            <small className="text-muted ms-2">(Minimum 2, Maximum 6)</small>
          </div>

          {allStudents.length === 0 ? (
            <Alert variant="info">Loading students...</Alert>
          ) : (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <Row>
                {allStudents.map(student => (
                  <Col md={6} key={student.id} className="mb-2">
                    <Form.Check
                      type="checkbox"
                      id={`modal-student-${student.id}`}
                      label={
                        <span>
                          <strong>{student.name} {student.surname}</strong>
                          <br />
                          <small className="text-muted">{student.email}</small>
                        </span>
                      }
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => handleStudentToggle(student.id)}
                    />
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {/* Anteprima studenti selezionati */}
          {selectedStudents.length > 0 && (
            <div className="mt-3 p-2 bg-light rounded">
              <h6>Selected Students:</h6>
              <div>
                {selectedStudents.map(studentId => {
                  const student = allStudents.find(s => s.id === studentId);
                  return (
                    <Badge 
                      key={studentId} 
                      bg="success" 
                      className="me-2 mb-1"
                      style={{ fontSize: '0.9em' }}
                    >
                      {student?.name} {student?.surname}
                      <Button
                        variant="link"
                        size="sm"
                        className="text-white p-0 ms-1"
                        onClick={() => handleStudentToggle(studentId)}
                        style={{ textDecoration: 'none' }}
                      >
                        ✕
                      </Button>
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleConfirmGroup}
            disabled={selectedStudents.length < 2}
          >
            ✅ Confirm Group ({selectedStudents.length})
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default CreateAssignment;