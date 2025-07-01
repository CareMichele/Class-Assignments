[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/D-71gcBD)
# Exam #2: "Class Assignments"
## Student: s349483 CARENA MICHELE 

## React Client Application Routes

- Route `/`: Login page - authentication for teachers and students
- Route `/dashboard`: Main dashboard that shows different views based on user role (teacher or student)

## API Server

- POST `/api/login`
  - request body: `{ email: string, password: string }`
  - response body: `{ user: { id, name, surname, email, role } }`
- POST `/api/logout`
  - request parameters: none
  - response body: success message
- GET `/api/assignments/student`
  - request parameters: none (student ID from session)
  - response body: array of assignments for the logged-in student
- POST `/api/assignments/:assignmentId/answer`
  - request parameters: assignmentId in URL
  - request body: `{ answer: string, studentIds: number[] }`
  - response body: success message
- POST `/api/validate-group`
  - request body: `{ studentIds: number[] }`
  - response body: `{ valid: boolean, message?: string }`
- POST `/api/assignments`
  - request body: `{ question: string }`
  - response body: `{ id: number, question: string, ... }`
- GET `/api/teachers/:teacherId/assignments`
  - request parameters: teacherId in URL
  - response body: array of assignments created by the teacher
- POST `/api/assignments/:assignmentId/evaluate`
  - request parameters: assignmentId in URL
  - request body: `{ score: number }`
  - response body: success message
- GET `/api/students/:studentId/scores`
  - request parameters: studentId in URL
  - response body: `{ averageScore: number }`
- GET `/api/teachers/:teacherId/class-status`
  - request parameters: teacherId in URL
  - response body: array of students with assignment statistics

## Database Tables

### Table "user"
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `name` - TEXT NOT NULL
- `surname` - TEXT NOT NULL
- `email` - TEXT UNIQUE NOT NULL
- `role` - TEXT NOT NULL CHECK ('teacher','student')

### Table "assignment"
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `question` - TEXT NOT NULL
- `answer` - TEXT
- `score` - INTEGER CHECK (0-30)
- `status` - TEXT NOT NULL DEFAULT 'open' CHECK ('open','closed')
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


## Main React Components

- `Login` (in `Login.jsx`): Authentication component that handles user login for both teachers and students
- `Dashboard` (in `Dashboard.jsx`): Main container that renders different views based on user role and manages the refresh trigger
- `CreateAssignment` (in `CreateAssignment.jsx`): Form component for teachers to create new assignments
- `TeacherAssignment` (in `TeacherAssignment.jsx`): Table component showing teacher's assignments with evaluation functionality
- `StudentAssignment` (in `StudentAssignment.jsx`): Component for students to view and answer assignments
- `ClassStatus` (in `ClassStatus.jsx`): Table component showing class-wide statistics for teachers

## Screenshot

![Screenshot](./img/screenshot.jpg)

## Users Credentials

