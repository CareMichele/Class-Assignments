import { useState } from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import CreateAssignment from './CreateAssignment'; 
import TeacherAssignment from './TeacherAssignment';
import StudentAssignment from './StudentAssignment';
import ClassStatus from './ClassStatus';

function Dashboard({ user, onLogout }) {
  const [refreshTrigger, setRefreshTrigger] = useState(0); // To force assignment refresh

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3001/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      onLogout();
    } catch (err) {
      onLogout(); // Logout even if there's an error
    }
  };

  const handleAssignmentCreated = () => {
     // Increment trigger to force TeacherAssignment refresh
      setRefreshTrigger(prev => prev+1); 
  };
  
  const handleAssignmentEvaluated = () => {
    // Increment trigger to force StudentAssignment refresh
    setRefreshTrigger(prev => prev + 1);
  }

  return (
    <div className="container mt-4">
      <Card>
        <Card.Header className="position-relative text-center">
          <div className="w-100">
            <h2 className="mb-0">
              👋 <strong>Welcome {user.name} {user.surname}</strong>
              <span className="text-muted ms-2">
                | {user.role === 'teacher' ? '👨‍🏫 Teacher Dashboard' : '👨‍🎓 Student Dashboard'}
              </span>
            </h2>
          </div>
          <Button
            variant="outline-danger"
            onClick={handleLogout}
            className="position-absolute end-0 top-50 translate-middle-y me-3">
            Logout
          </Button>
        </Card.Header>

        <Card.Body>
          {user.role === 'teacher' ? (
            <div>
              <CreateAssignment teacherId={user.id} onAssignmentCreated = {handleAssignmentCreated}/>
              <div className="mt-4">
               <TeacherAssignment teacherId={user.id} refreshTrigger={refreshTrigger} onAssignmentEvaluated = {handleAssignmentEvaluated} ></TeacherAssignment>
              </div>
              <div className="mt-4">
                <ClassStatus teacherId={user.id} refreshTrigger={refreshTrigger} />
              </div>
            </div>
          ) : (
            <div>
              <StudentAssignment studentId={user.id} refreshTrigger={refreshTrigger}/>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

export default Dashboard;