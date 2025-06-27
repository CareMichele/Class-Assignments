import sqlite from 'sqlite3';

const db = new sqlite.Database('db/db.sqlite', (err) => {
  if (err) throw err;
});

// Funzione per trovare un utente tramite email (per il login)
export const getUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM user WHERE email = ?';
    db.get(sql, [email], (err, user) => {
      if (err) {
        reject(err);
      } else {
        resolve(user); // ritorna undefined se non trova l'utente
      }
    });
  });
};

// Funzione per trovare un utente tramite ID (per deserializzare la sessione)
export const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM user WHERE id = ?';
    db.get(sql, [id], (err, user) => {
      if (err) {
        reject(err);
      } else {
        resolve(user);
      }
    });
  });
};

export const getAssignmentForStudent = (studentId) => {
  return new Promise((resolve, reject) =>{
    const sql = `
      SELECT a.*, g.id as group_id
      FROM assignment a
      JOIN groups g ON a.id = g.assignment_id
      JOIN group_students gs ON g.id = gs.group_id
      WHERE gs.student_id = ? 
        AND a.status = 'open'
    `;
    db.all(sql, [studentId], (err, assignments) => {
      if (err) {
        reject(err);
      } else {
        resolve(assignments); // ritorna un array di assignments
      }
    });
  });
};

export const addAnswerToAssignment = (assignmentId, studentId, answer) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE assignment
      SET answer = ?
      WHERE id = ? 
    `;
    db.run(sql, [answer, assignmentId], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ assignmentId, studentId, answer }); // ritorna l'oggetto inserito
      }
    });
  });
}