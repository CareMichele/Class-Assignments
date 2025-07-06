[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/D-71gcBD)
# Exam #2: "Class Assignments"
## Student: s349483 CARENA MICHELE 

## React Client Application Routes

- Route `/`: Redirects to login page or dashboard based on authentication status  
- Route `/login`: Login page - authentication for teachers and students
- Route `/dashboard`: Main dashboard that shows different views based on user role (teacher or student)


## Main React Components

- `Login` (in `Login.jsx`): Authentication component that handles user login for both teachers and students with form validation
- `Dashboard` (in `Dashboard.jsx`): Main container that renders different views based on user role and manages the refresh trigger for synchronization
- `CreateAssignment` (in `CreateAssignment.jsx`): Form component for teachers to create new assignments with group validation and student selection modal
- `TeacherAssignment` (in `TeacherAssignment.jsx`): Table component showing teacher's assignments with evaluation functionality and modal for scoring
- `StudentAssignment` (in `StudentAssignment.jsx`): Component for students to view assignments with dual sections - a scores/stats overview showing completed assignments with individual scores and overall average, and an expandable interface for answering open assignments
- `ClassStatus` (in `ClassStatus.jsx`): Table component showing class-wide statistics for teachers with sorting functionality


## API Server

- POST `/api/auth/login`
  - request body: `{ email: string, password: string }`
  - response body: `{ user: { id, name, surname, email, role } }`
- POST `/api/auth/logout`
  - request parameters: none
  - response body: success message
- GET `/api/auth`
  - request parameters: none (authentication check)
  - response body: `{ id, name, surname, email, role }`

- GET `/api/students`
  - request parameters: none
  - response body: array of all students
- GET `/api/students/:studentId/assignments`
  - request parameters: studentId in URL
  - response body: array of open assignments for the logged-in student
- GET `/api/students/:studentId/scores`
  - request parameters: studentId in URL
  - response body: `{ assignments: array, averageScore: number }`

- POST `/api/assignments`
  - request body: `{ question: string, studentIds: number[], teacherId: number, status: string }`
  - response body: `{ message: string, assignment: object }`
- PUT `/api/assignments/:assignmentId/answer`
  - request parameters: assignmentId in URL
  - request body: `{ answer: string }`
  - response body: success message
- PUT `/api/assignments/:assignmentId/evaluation`
  - request parameters: assignmentId in URL
  - request body: `{ score: number }`
  - response body: success message
- POST `/api/assignments/:assignmentId/check-answer`
  - request parameters: assignmentId in URL
  - request body: `{ answer: string }`
  - response body: `{ message: string, isSame: boolean, currentAnswer: string }`

- GET `/api/teachers/:teacherId/assignments`
  - request parameters: teacherId in URL
  - response body: array of assignments created by the teacher
- POST `/api/teachers/:teacherId/validate-group`
  - request parameters: teacherId in URL
  - request body: `{ studentIds: number[] }`
  - response body: `{ valid: boolean, message: string }`
- GET `/api/teachers/:teacherId/class-status`
  - request parameters: teacherId in URL
  - response body: array of students with assignment statistics

## Database Tables

### Table "user"
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `name` - TEXT NOT NULL
- `surname` - TEXT NOT NULL
- `email` - TEXT UNIQUE NOT NULL
- `password` - TEXT NOT NULL (bcrypt hashed)
- `role` - TEXT NOT NULL CHECK (role IN ('teacher','student'))

### Table "assignment"
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `question` - TEXT NOT NULL
- `answer` - TEXT
- `score` - INTEGER CHECK (score >= 0 AND score <= 30)
- `status` - TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed'))
- `created_at` - DATETIME DEFAULT CURRENT_TIMESTAMP
- `evaluated_at` - DATETIME
- `teacher_id` - INTEGER NOT NULL 
- FOREIGN KEY (teacher_id) REFERENCES user(id) ON DELETE CASCADE

### Table "groups"
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `assignment_id` - INTEGER NOT NULL
- FOREIGN KEY (assignment_id) REFERENCES assignment(id) ON DELETE CASCADE

### Table "group_students"
- `group_id` - INTEGER NOT NULL
- `student_id` - INTEGER NOT NULL
- PRIMARY KEY (group_id, student_id)
- FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
- FOREIGN KEY (student_id) REFERENCES user(id) ON DELETE CASCADE


## Screenshots

### Assignment Creation
![Assignment Creation](img/assignment-creation.png)

### Class Status Overview
![Class Status](img/class-status.png)

## Users Credentials

### Teachers
- **Mario Rossi** - Email: `mario.rossi@teacher.edu` | Password: `teacher`
- **Anna Verdi** - Email: `anna.verdi@teacher.edu` | Password: `teacher`

### Students
- **Luca Bianchi** - Email: `luca.bianchi@student.edu` | Password: `student`
- **Sofia Neri** - Email: `sofia.neri@student.edu` | Password: `student`
- **Marco Gialli** - Email: `marco.gialli@student.edu` | Password: `student`
- **Elena Blu** - Email: `elena.blu@student.edu` | Password: `student`
- **Alessandro Ferri** - Email: `alessandro.ferri@student.edu` | Password: `student`
- **Giulia Romano** - Email: `giulia.romano@student.edu` | Password: `student`
- **Matteo Conti** - Email: `matteo.conti@student.edu` | Password: `student`
- **Chiara Marino** - Email: `chiara.marino@student.edu` | Password: `student`
- **Francesco Greco** - Email: `francesco.greco@student.edu` | Password: `student`
- **Valentina Bruno** - Email: `valentina.bruno@student.edu` | Password: `student`
- **Davide Gallo** - Email: `davide.gallo@student.edu` | Password: `student`
- **Martina Costa** - Email: `martina.costa@student.edu` | Password: `student`
- **Simone Ricci** - Email: `simone.ricci@student.edu` | Password: `student`
- **Federica Barbieri** - Email: `federica.barbieri@student.edu` | Password: `student`
- **Lorenzo Fontana** - Email: `lorenzo.fontana@student.edu` | Password: `student`
- **Sara Santoro** - Email: `sara.santoro@student.edu` | Password: `student`
- **Andrea Mariani** - Email: `andrea.mariani@student.edu` | Password: `student`
- **Francesca Rinaldi** - Email: `francesca.rinaldi@student.edu` | Password: `student`
- **Riccardo Ferrari** - Email: `riccardo.ferrari@student.edu` | Password: `student`
- **Alessia Lombardi** - Email: `alessia.lombardi@student.edu` | Password: `student`
- **Tommaso Moretti** - Email: `tommaso.moretti@student.edu` | Password: `student`
- **Ilaria Esposito** - Email: `ilaria.esposito@student.edu` | Password: `student`
- **Gabriele Mancini** - Email: `gabriele.mancini@student.edu` | Password: `student`

*All student accounts use the password `student`. All teacher accounts use the password `teacher`.*
