
-- Enable foreign key constraints
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS user;
DROP TABLE IF EXISTS assignment;
DROP TABLE IF EXISTS groups;
DROP TABLE IF EXISTS group_students;

-- Table: user
CREATE TABLE user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    surname TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
    password TEXT NOT NULL
);

-- Table: assignment
CREATE TABLE assignment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT,
    score INTEGER CHECK (score >= 0 AND score <= 30),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    evaluated_at DATETIME,
    teacher_id INTEGER NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES user(id) ON DELETE CASCADE  
);

-- Table: groups
CREATE TABLE groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL,
    FOREIGN KEY (assignment_id) REFERENCES assignment(id) ON DELETE CASCADE
);

-- Table: group_students
CREATE TABLE group_students (
    group_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    PRIMARY KEY (group_id, student_id),
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES user(id) ON DELETE CASCADE
);

-- Sample teachers (password: 'teacher' hashed with bcrypt)
INSERT INTO user (name, surname, email, role, password) VALUES 
('Mario', 'Rossi', 'mario.rossi@school.edu', 'teacher', '$2b$10$ZDGtt/WJTgLGYc7BZfXlHeehkSIE99QWpAVzN63f67W.TcKaB/bi.'),
('Anna', 'Verdi', 'anna.verdi@school.edu', 'teacher', '$2b$10$ZDGtt/WJTgLGYc7BZfXlHeehkSIE99QWpAVzN63f67W.TcKaB/bi.');

-- Sample students (at least 20 students - password: 'student')
INSERT INTO user (name, surname, email, role, password) VALUES 
('Luca', 'Bianchi', 'luca.bianchi@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Sofia', 'Neri', 'sofia.neri@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Marco', 'Gialli', 'marco.gialli@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Elena', 'Blu', 'elena.blu@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Alessandro', 'Ferri', 'alessandro.ferri@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Giulia', 'Romano', 'giulia.romano@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Matteo', 'Conti', 'matteo.conti@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Chiara', 'Marino', 'chiara.marino@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Francesco', 'Greco', 'francesco.greco@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Valentina', 'Bruno', 'valentina.bruno@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Davide', 'Gallo', 'davide.gallo@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Martina', 'Costa', 'martina.costa@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Simone', 'Ricci', 'simone.ricci@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Federica', 'Barbieri', 'federica.barbieri@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Lorenzo', 'Fontana', 'lorenzo.fontana@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Sara', 'Santoro', 'sara.santoro@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Andrea', 'Mariani', 'andrea.mariani@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Francesca', 'Rinaldi', 'francesca.rinaldi@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Riccardo', 'Ferrari', 'riccardo.ferrari@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Alessia', 'Lombardi', 'alessia.lombardi@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Tommaso', 'Moretti', 'tommaso.moretti@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Ilaria', 'Esposito', 'ilaria.esposito@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C'),
('Gabriele', 'Mancini', 'gabriele.mancini@student.edu', 'student', '$2b$10$lC8XleAseG5X2.8f1kfE2ej7yFDPIFu2NPl3zfWVd3TCCsBTk7T0C');

-- Sample assignments by first teacher (Mario Rossi)
-- One closed assignment with answer and score
INSERT INTO assignment (question, teacher_id, status, answer, score, evaluated_at) VALUES 
('Explain the principles of object-oriented programming and provide examples of each principle in a programming language of your choice', 1, 'closed', 'Object-oriented programming is based on four main principles: 1) Encapsulation - hiding internal details and exposing only necessary methods. 2) Inheritance - creating new classes based on existing ones. 3) Polymorphism - ability to use objects of different types through the same interface. 4) Abstraction - simplifying complex systems by modeling classes based on essential properties.', 28.0, datetime('now', '-5 days'));

-- One open assignment without answer
INSERT INTO assignment (question, teacher_id) VALUES 
('Describe the Model-View-Controller (MVC) architectural pattern and explain how it separates concerns in web applications. Provide examples of how each component interacts with the others', 1);

-- Sample groups for assignments
INSERT INTO groups (assignment_id) VALUES (1), (2);

-- Group 1 (closed assignment): students Luca, Sofia, Marco (ids 3,4,5)
INSERT INTO group_students (group_id, student_id) VALUES 
(1, 3), (1, 4), (1, 5);

-- Group 2 (open assignment): students Elena, Alessandro, Giulia, Matteo (ids 6,7,8,9)
INSERT INTO group_students (group_id, student_id) VALUES 
(2, 6), (2, 7), (2, 8), (2, 9);
