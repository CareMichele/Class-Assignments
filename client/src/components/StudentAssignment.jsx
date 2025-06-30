import { useState, useEffect, Fragment } from 'react';
import { Table, Button, Badge, Alert, Form, Card, Row, Col } from 'react-bootstrap';

function StudentAssignment({ studentId, refreshTrigger }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedAssignment, setExpandedAssignment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [averageScore, setAverageScore] = useState(null);
  const [closedAssignments, setClosedAssignments] = useState([]); // Per gli assignment chiusi

  // Carica gli assignment quando il componente si monta
  useEffect(() => {
    fetchStudentAssignments();
    fetchStudentScore();
  }, [studentId, refreshTrigger]);

  const fetchStudentAssignments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/assignments/student`, {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setAssignments(data);

        const initialAnswers = {};
        data.forEach(a => {
          if (a.answer) {
            initialAnswers[a.id] = a.answer; // Precarica la risposta se già presente
          }
        });
        setAnswers(initialAnswers); // Inizializza lo stato delle risposte
      } else {
        setError('Errore nel caricamento degli assignment');
      }
    } catch (err) {
      setError('Errore di connessione');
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
        console.error('Errore nel caricamento dei voti');
      }
    } catch (err) {
      console.error('Errore di connessione per i voti');
    }
  };

  const handleAnswer = (assignmentId) => () => {
    if(expandedAssignment === assignmentId) {
      setExpandedAssignment(null); // Chiude l'assegnamento se già aperto
    }else{
      setExpandedAssignment(assignmentId); // Apre il form per rispondere
    }
  };

  //gestisce il cambio di testo nella textarea
  const handleAnswerChange = (assignmentId, answer) => {
    setAnswers(prevAnswers => ({
      ...prevAnswers,
      [assignmentId]: answer
    }));
  };
  
  const handleSubmitAnswer = async (assignmentId) => {
    const answer = answers[assignmentId];
    if (!answer || answer.trim() === '') {
      //setError('La risposta non può essere vuota');
      return; // Non inviare risposte vuote
    }
    try{
      const response = await fetch(`http://localhost:3001/api/assignments/${assignmentId}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ answer }),
      });
      setExpandedAssignment(null); // Chiude il form dopo l'invio
      if (response.ok) {
        const data = await response.json();
        /*
        Copia tutte le vecchie risposte (...prevAnswers)
        Sovrascrive solo la risposta associata a assignmentId, mettendola a stringa vuota ''
        */ 
        setAnswers(prevAnswers => ({
          ...prevAnswers,
          [assignmentId]: '' // Resetta la risposta dopo l'invio
        }));
        fetchStudentAssignments(); // Ricarica gli assignment per mostrare lo stato aggiornato
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore durante l\'invio della risposta');
      }

    }catch (err){
      console.error('Errore durante l\'invio della risposta:', err);
      setError('Errore durante l\'invio della risposta');
    }
  };

  return (
    <div>
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Header>
          <h4>📊 I tuoi Voti e Media</h4>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <h5>
                🎯 Media Complessiva: {' '}
                {averageScore !== null ? (
                  <Badge bg="primary" style={{ fontSize: '1.2em' }}>
                    {averageScore}/30
                  </Badge>
                ) : (
                  <Badge bg="secondary">Nessun voto</Badge>
                )}
              </h5>
            </Col>
            <Col md={6}>
              <h5>
                📋 Assignment Valutati: {' '}
                <Badge bg="success">{closedAssignments.length}</Badge>
              </h5>
            </Col>
          </Row>

          {closedAssignments.length > 0 && (
            <div className="mt-3">
              <h6>📈 Dettaglio Voti:</h6>
              <Table responsive size="sm">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Domanda</th>
                    <th>Gruppo</th>
                    <th>Voto</th>
                    <th>Data Valutazione</th>
                  </tr>
                </thead>
                <tbody>
                  {closedAssignments.map(assignment => (
                    <tr key={assignment.id}>
                      <td><strong>#{assignment.id}</strong></td>
                      <td>
                        <div style={{ maxWidth: '200px' }}>
                          {assignment.question.length > 50 
                            ? `${assignment.question.substring(0, 50)}...`
                            : assignment.question
                          }
                        </div>
                      </td>
                      <td>
                        <Badge bg="outline-primary">
                          {assignment.group_size} studenti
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
          <h4>📝 Assignment Aperti</h4>
        </Card.Header>
        <Card.Body>
      {assignments.length === 0 ? (
        <Alert variant="info">
          🎉 Non hai assignment aperti al momento!
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>ID</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Gruppo</th>
                  <th>Creato</th>
                  <th>Azioni</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
                  <Fragment key={assignment.id}>
                    <tr>
                      <td><strong>#{assignment.id}</strong></td>
                      <td>
                        <div style={{ maxWidth: '200px' }}>
                          {assignment.question.length > 50 
                            ? `${assignment.question.substring(0, 50)}...`
                            : assignment.question
                          }
                        </div>
                      </td>
                      <td>
                        {assignment.answer ? (
                          <Badge bg="success">✅ Risposto</Badge>
                        ) : (
                          <Badge bg="warning">⏳ Da rispondere</Badge>
                        )}
                      </td>
                      <td>
                        <Badge bg="outline-primary">
                          {assignment.students ? assignment.students.length : 0} studenti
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
                          {assignment.answer ? "✏️ Modifica" : "✍️ Rispondi"}
                        </Button>
                      </td>
                    </tr>

              {/*riga espandibile*/} 
              {expandedAssignment === assignment.id && (
                <tr>
                  <td colSpan="6" className="bg-light">
                    <div className="p-3">
                      <h5>Rispondi all'Assignment</h5>
                      <Form.Group className="mb-3">
                          <Form.Control
                            as="textarea"
                            rows={4}
                            placeholder="Inserisci la tua risposta qui..."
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
                            🚀 Invia Risposta
                          </Button>
                          <Button 
                            variant="outline-secondary" 
                            onClick={() => setExpandedAssignment(null)}
                          >
                            Annulla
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
