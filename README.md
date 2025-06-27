[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/D-71gcBD)
# Exam #N: "Exam Title"
## Student: s123456 LASTNAME FIRSTNAME 

## React Client Application Routes

- Route `/`: page content and purpose
- Route `/something/:param`: page content and purpose, param specification
- ...

## API Server

- POST `/api/something`
  - request parameters and request body content
  - response body content
- GET `/api/something`
  - request parameters
  - response body content
- POST `/api/something`
  - request parameters and request body content
  - response body content
- ...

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
- `score` - REAL CHECK (0-30)
- `status` - TEXT NOT NULL DEFAULT 'open' CHECK ('open','closed')
- `created_at` - DATETIME DEFAULT CURRENT_TIMESTAMP
- `evaluated_at` - DATETIME
- `teacher_id` - INTEGER NOT NULL 
- FOREIGN KEY (teacher_id) REFERENCES user(id)

### Table "groups"
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `assignement_id` - INTEGER NOT NULL
- FOREIGN KEY (assignment_id) REFERENCES assignment(id)

### Table "group_students"
- `group_id` - INTEGER NOT NULL
- `student_id` - INTEGER NOT NULL
- PRIMARY KEY (group_id,student_id),
- FOREIGN KEY (group_id) REFERENCES groups(id)
- FOREIGN KEY (student_id) REFERENCES user(id)


## Main React Components

- `ListOfSomething` (in `List.js`): component purpose and main functionality
- `GreatButton` (in `GreatButton.js`): component purpose and main functionality
- ...

(only _main_ components, minor ones may be skipped)

## Screenshot

![Screenshot](./img/screenshot.jpg)

## Users Credentials

- username, password (plus any other requested info)
- username, password (plus any other requested info)
