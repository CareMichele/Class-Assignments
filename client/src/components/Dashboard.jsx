import { useState, useEffect, Fragment } from 'react';
import { Card, Table, Button, Badge, Alert, Form } from 'react-bootstrap';
import CreateAssignment from './CreateAssignment'; 

function Dashboard({ user, onLogout }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedAssignment, setExpandedAssignment] = useState(null);
  const [answers, setAnswers] = useState({});

  // Carica gli assignment quando il componente si monta
  useEffect(() => {
    if (user.role === 'student') {
      fetchStudentAssignments();
    }
  }, [user]);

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

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3001/api/logout', {
        method: 'POST',
        credentials: 'include'
      });
      onLogout();
    } catch (err) {
      console.error('Logout error:', err);
      onLogout(); // Logout anche se c'è errore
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

  const handleAssignmentCreated = (newAssignment) => {
    console.log('Nuovo assignment creato:', newAssignment);
    // Qui puoi aggiornare la lista degli assignment se necessario
  };

  return (
    <div className="container mt-4">
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div>
            <h2>Welcome {user.name} {user.surname}!</h2>
            <Badge bg={user.role === 'teacher' ? 'primary' : 'success'}>
              {user.role}
            </Badge>
          </div>
          <Button variant="outline-danger" onClick={handleLogout}>
            Logout
          </Button>
        </Card.Header>

        <Card.Body>
          {user.role === 'teacher' ? (
            <div>
              <h4>👨‍🏫 Teacher Dashboard</h4>
              <CreateAssignment teacherId={user.id} onAssignmentCreated = {handleAssignmentCreated}/>
              <div className="mt-4">
                <h5>📝 Your Assignment</h5>
              </div>
            </div>
          ) : (
            <div>
              <h4>📝 I tuoi Assignment Aperti</h4>
              
              {error && <Alert variant="danger">{error}</Alert>}
              
              {loading ? (
                <div className="text-center">
                  <p>Caricamento assignment...</p>
                </div>
              ) : assignments.length === 0 ? (
                <Alert variant="info">
                  🎉 Non hai assignment aperti al momento!
                </Alert>
              ) : (
                <Table striped bordered hover responsive>
                  <thead className="table-dark">
                    <tr>
                      <th>#</th>
                      <th>Domanda</th>
                      <th>Gruppo</th>
                      <th>Scadenza</th>
                      <th>Stato</th>
                      <th>Azioni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((assignment, index) => (
                      <Fragment key={assignment.id}>
                      <tr>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{assignment.question}</strong>
                        </td>
                        <td>
                          <Badge bg="secondary">Gruppo {assignment.group_id}</Badge>
                        </td>
                        <td>
                          {assignment.deadline ? 
                            new Date(assignment.deadline).toLocaleDateString('it-IT') : 
                            'Nessuna scadenza'
                          }
                        </td>
                        <td>
                          <Badge bg="warning">Aperto</Badge>
                        </td>
                        <td>
                          <Button 
                            variant="primary" 
                            size="sm"
                            onClick={handleAnswer(assignment.id)}
                          >
                            {expandedAssignment === assignment.id ? '❌ Chiudi' :'📝 Rispondi'}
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
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

export default Dashboard;