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
      SELECT a.*, g.id as group_id, (SELECT COUNT(*) FROM group_students gs WHERE gs.group_id = g.id) as group_size
      FROM assignment a
      JOIN groups g ON a.id = g.assignment_id
      JOIN group_students gs ON g.id = gs.group_id
      WHERE gs.student_id = ? AND a.status = 'open'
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
        resolve({ assignmentId, studentId, answer }); // return the inserted object
      }
    });
  });
}

export const getAllStudents = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM user WHERE role = "student"';
    db.all(sql, [], (err, students) => {
      if (err) {
        reject(err);
      } else {
        resolve(students); // ritorna un array di studenti
      }
    });
  });
}
// Controlla se un gruppo di studenti viola il vincolo delle 2 collaborazioni
export const checkGroupConstraints = async (teacherId, studentIds) => {
  return new Promise((resolve, reject) => {
    const violations = [];
    let checksCompleted = 0;
    const totalChecks = studentIds.length * (studentIds.length - 1) / 2; // Numero di coppie

    if (totalChecks === 0) {
      return resolve(violations);
    }

    // Controlla ogni coppia di studenti
    for (let i = 0; i < studentIds.length; i++) {
      for (let j = i + 1; j < studentIds.length; j++) {
        const student1 = studentIds[i];
        const student2 = studentIds[j];

        const sql = `
          SELECT COUNT(*) as collaborations
          FROM assignment a1
          JOIN groups g1 ON a1.id = g1.assignment_id
          JOIN group_students gs1 ON g1.id = gs1.group_id
          JOIN group_students gs2 ON g1.id = gs2.group_id
          WHERE a1.teacher_id = ? 
            AND gs1.student_id = ? 
            AND gs2.student_id = ? 
            AND gs1.student_id < gs2.student_id
        `;

        db.get(sql, [teacherId, Math.min(student1, student2), Math.max(student1, student2)], (err, row) => {
          if (err) {
            return reject(err);
          }

          // query result
          if (row.collaborations >= 2) {
            // Find student names for error message
            const sql2 = `SELECT name, surname FROM user WHERE id IN (?, ?)`;
            db.all(sql2, [student1, student2], (err2, students) => {
              if (!err2 && students.length === 2) {
                violations.push(`${students[0].name} ${students[0].surname} & ${students[1].name} ${students[1].surname}`);
              }
              
              checksCompleted++;
              if (checksCompleted === totalChecks) {
                resolve(violations);
              }
            });
          } else {
            checksCompleted++;
            if (checksCompleted === totalChecks) {
              resolve(violations);
            }
          }
        });
      }
    }
  });
};

export const addAssignment = (question, studentIds, teacherId, status) => {
  return new Promise((resolve, reject) => {
    //Prima crea l'assignment
    const sqlAssignment = `
      INSERT INTO assignment (question, answer, score, status, created_at, evaluated_at, teacher_id)
      VALUES (?, NULL, NULL, ?, datetime('now'), NULL, ?)
    `;

    db.run(sqlAssignment, [question, status, teacherId], function(err) {
      if (err) {
        return reject(err);
      }

      const assignmentId = this.lastID; // 👈 ID dell'assignment appena creato

      //crea il gruppo
      const sqlGroup = `INSERT INTO groups (assignment_id) VALUES (?)`;
      
      db.run(sqlGroup, [assignmentId], function(err) {
        if (err) {
          return reject(err);
        }

        const groupId = this.lastID; // 👈 ID del gruppo appena creato

        //aggiungi gli studenti uno per uno
        addStudentsToGroup(groupId, studentIds)
          .then(() => {
            resolve({
              id: assignmentId,
              question: question,
              teacher_id: teacherId,
              status: status,
              group_id: groupId,
              student_ids: studentIds
            });
          })
          .catch(reject);
      });
    });
  });
};

// 👈 Funzione per aggiungere studenti al gruppo
const addStudentsToGroup = (groupId, studentIds) => {
  return new Promise((resolve, reject) => {
    let studentsAdded = 0;
    
    studentIds.forEach(studentId => {
      const sql = `INSERT INTO group_students (group_id, student_id) VALUES (?, ?)`;
      
      db.run(sql, [groupId, studentId], function(err) {
        if (err) {
          return reject(err);
        }
        
        studentsAdded++;
        
        // 👈 Se ho aggiunto tutti gli studenti, finito!
        if (studentsAdded === studentIds.length) {
          resolve();
        }
      });
    });
  });
};

export const getAssignmentsByTeacherId = (teacherId) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT a.*
      FROM assignment a
      WHERE a.teacher_id = ?
    `;
    db.all(sql, [teacherId], (err, assignments) => {
      if (err) {
        reject(err);
      } else {
        resolve(assignments); // ritorna un array di assignments
      }
    });
  });
}

export const updateAssignmentScore = (assignmentId, score) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE assignment
      SET score = ?, evaluated_at = datetime('now'), status = 'closed'
      WHERE id = ?
    `;
    db.run(sql, [score, assignmentId], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ assignmentId, score }); // return the updated object
      }
    });
  });
}

export const getClassStatusAllStudents = () => {
  return new Promise((resolve, reject) => {
    // Prima query: prendi tutti gli studenti
    const sql = `
      SELECT id, name, surname, email 
      FROM user 
      WHERE role = 'student'
      ORDER BY name, surname
    `;

    db.all(sql, [], (err, students) => {
      if (err) {
        reject(err);
        return;
      }

      // Per ogni studente, calcola i suoi dati
      const results = [];
      let completed = 0;

      students.forEach(student => {
        // Query semplice per contare assignment open/closed di questo studente
        const sqlStats = `
          SELECT 
            COUNT(CASE WHEN a.status = 'open' THEN 1 END) as open_assignments,
            COUNT(CASE WHEN a.status = 'closed' THEN 1 END) as closed_assignments,
            COUNT(a.id) as total_assignments
          FROM assignment a
          JOIN groups g ON a.id = g.assignment_id
          JOIN group_students gs ON g.id = gs.group_id
          WHERE gs.student_id = ?
        `;

        db.get(sqlStats, [student.id], (err, stats) => {
          if (err) {
            reject(err);
            return;
          }

          // Query per calcolare la media
          const sqlAverage = `
            SELECT 
              a.score,
              (SELECT COUNT(*) FROM group_students gs WHERE gs.group_id = g.id) as group_size
            FROM assignment a
            JOIN groups g ON a.id = g.assignment_id
            JOIN group_students gs ON g.id = gs.group_id
            WHERE gs.student_id = ? AND a.status = 'closed' AND a.score IS NOT NULL
          `;

          db.all(sqlAverage, [student.id], (err, scores) => {
            if (err) {
              reject(err);
              return;
            }

            // Calcola la media pesata 
            let totalWeightedScore = 0;
            let totalWeight = 0;

            scores.forEach(score => {
              const weight = 1.0 / score.group_size;
              totalWeightedScore += score.score * weight;
              totalWeight += weight;
            });

            const averageScore = totalWeight > 0 
              ? Math.round((totalWeightedScore / totalWeight) * 100) / 100 
              : null;

            // Aggiungi il risultato
            results.push({
              id: student.id,
              name: student.name,
              surname: student.surname,
              email: student.email,
              open_assignments: stats.open_assignments || 0,
              closed_assignments: stats.closed_assignments || 0,
              total_assignments: stats.total_assignments || 0,
              average_score: averageScore
            });

            completed++;
            if (completed === students.length) {
              resolve(results);
            }
          });
        });
      });

      // Se non ci sono studenti
      if (students.length === 0) {
        resolve([]);
      }
    });
  });
};

export const getStudentScores = (studentId) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        a.id, a.question, a.score, a.evaluated_at,
        (SELECT COUNT(*) FROM group_students gs WHERE gs.group_id = g.id) as group_size
      FROM assignment a
      JOIN groups g ON a.id = g.assignment_id
      JOIN group_students gs ON g.id = gs.group_id
      WHERE gs.student_id = ? AND a.status = 'closed' AND a.score IS NOT NULL
      ORDER BY a.evaluated_at DESC
    `;

    db.all(sql, [studentId], (err, assignments) => {
      if (err) {
        reject(err);
        return;
      }

      // Calcola la media pesata
      let totalWeightedScore = 0;
      let totalWeight = 0;

      assignments.forEach(assignment => {
        const weight = 1.0 / assignment.group_size;
        totalWeightedScore += assignment.score * weight;
        totalWeight += weight;
      });

      const averageScore = totalWeight > 0 
        ? Math.round((totalWeightedScore / totalWeight) * 100) / 100 
        : null;

      resolve({
        assignments: assignments,
        averageScore: averageScore
      });
    });
  });
};