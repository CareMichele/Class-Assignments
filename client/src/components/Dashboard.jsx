import { useState } from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import CreateAssignment from './CreateAssignment'; 
import TeacherAssignment from './TeacherAssignment';
import StudentAssignment from './StudentAssignment';

function Dashboard({ user, onLogout }) {
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Per forzare il refresh degli assignment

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

  const handleAssignmentCreated = (newAssignment) => {
     // Incrementa il trigger per forzare il refresh di TeacherAssignment
      setRefreshTrigger(prev => prev+1); 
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
               <TeacherAssignment teacherId={user.id} refreshTrigger={refreshTrigger}></TeacherAssignment>
              </div>
            </div>
          ) : (
            <div>
              <h4>👨‍� Student Dashboard</h4>
              <StudentAssignment studentId={user.id} />
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

export default Dashboard;