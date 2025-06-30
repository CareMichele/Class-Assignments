// import
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import initPassport from './passport-config.mjs';
import { getAssignmentForStudent, getUserByEmail, getUserById, 
  addAnswerToAssignment,getAllStudents, checkGroupConstraints, addAssignment,
  getAssignmentsByTeacherId, updateAssignmentScore,
  getClassStatusAllStudents,getStudentScores} from './dao.mjs';

initPassport(passport);
// init express
const app = new express();



//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
//app.use(morgan('dev'));
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(session({
    secret: "secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use(passport.initialize());
app.use(passport.session());

const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: 'Not authenticated' });
  
}

app.get('/api/auth', isLoggedIn, (req, res) => {
  const { id, name, email, role } = req.user;
  res.json({ id, name, email, role });
});

//login
app.post('/api/login', (req, res, next) => {
  passport.authenticate('local', (err, user) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: 'Incorrect e-mail and/or password' });

    req.login(user, (err) => {
      if (err) return next(err);
      return res.json({
        message: 'Logged in',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    });
  })(req, res, next);
});

//logout
app.post('/api/logout', (req, res) => {
  req.logout((err) => {
    res.end();
  });
});


//get open assignment for student
app.get('/api/assignments/student', isLoggedIn, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const assignmentForStudent = await getAssignmentForStudent(req.user.id);
    res.json(assignmentForStudent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.post('/api/assignments/:assignmentId/answer', isLoggedIn, async (req, res) => {
  const { assignmentId } = req.params;
  const { answer } = req.body;

  if (!answer) {
    return res.status(400).json({ message: 'Answer is required' });
  }

  try {
   /*const user = await getUserById(req.user.id);
    if (!user || user.role !== 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }*/

    const result = await addAnswerToAssignment(assignmentId, req.user.id, answer);
    res.json({ message: 'Answer submitted successfully', assignmentId, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


app.get('/api/students', isLoggedIn, async (req, res) => {
  try {
    const students = await getAllStudents();
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// API per validare un gruppo di studenti
app.post('/api/teachers/:teacherId/validate-group', isLoggedIn, async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const { studentIds } = req.body;

    // Verifica che l'utente sia il teacher giusto
    /*if (req.user.role !== 'teacher' || req.user.id !== teacherId) {
      return res.status(403).json({ message: 'Non autorizzato' });
    }*/

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length < 2 || studentIds.length > 6) {
      return res.status(400).json({ 
        valid: false, 
        message: 'Il gruppo deve contenere tra 2 e 6 studenti' 
      });
    }

    // Controlla tutte le coppie di studenti
    const violations = await checkGroupConstraints(teacherId, studentIds);
    
    if (violations.length > 0) {
      return res.json({
        valid: false,
        message: `I seguenti studenti hanno già collaborato insieme in 2+ assignment: ${violations.join(', ')}`
      });
    }

    res.json({ 
      valid: true, 
      message: 'Gruppo valido' 
    });

  } catch (err) {
    console.error('Errore validazione gruppo:', err);
    res.status(500).json({ message: 'Errore del server' });
  }
});

app.post('/api/assignments', isLoggedIn, async (req, res) => {
  try{
    const { question, studentIds } = req.body;
    const teacherId = req.user.id; // 👈 Prendi dal user loggato
    const status = 'open'; // 👈 Sempre open alla creazione

    if (!question || !studentIds || studentIds.length < 2) {
      return res.status(400).json({ message: 'Domanda e almeno 2 studenti richiesti' });
    }

    // Verifica che l'utente sia un teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Solo i teacher possono creare assignment' });
    }

    // Aggiungi l'assegnamento al database
    const newAssignment = await addAssignment(question, studentIds, teacherId, status);
    
    res.status(201).json({ message: 'Assignment creato con successo', assignment: newAssignment });

  }catch (err) {
    console.error('Errore creazione assignment:', err);
    res.status(500).json({ message: 'Errore del server' });
  }
});

export default app;

app.get('/api/teachers/:teacherId/assignments', isLoggedIn, async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);

    const assignments = await getAssignmentsByTeacherId(teacherId);
    res.json(assignments);
  } catch (err) {
    console.error('Errore nel caricamento degli assignment:', err);
    res.status(500).json({ message: 'Errore del server' });
  }
});

app.post('/api/assignments/:assignmentId/evaluate', isLoggedIn, async (req, res) => {
  const { assignmentId } = req.params;
  const { score } = req.body;

  if (typeof score !== 'number' || score < 0 || score > 30) {
    return res.status(400).json({ message: 'Il punteggio deve essere un numero tra 0 e 30' });
  }

  try {
    const ris = await updateAssignmentScore(assignmentId, score);
    if (!ris) {
      return res.status(404).json({ message: 'Assignment non trovato' });
    }
    res.json({ message: 'Punteggio assegnato con successo', assignmentId, score });
  } catch (err) {
    console.error('Errore durante l\'assegnazione del punteggio:', err);
    res.status(500).json({ message: 'Errore del server' });
  }
});


app.get('/api/teachers/:teacherId/class-status', isLoggedIn, async (req, res) => {
  try {
    //const teacherId = parseInt(req.params.teacherId);

    const classStatus = await getClassStatusAllStudents();


    res.json(classStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/api/students/:studentId/scores', isLoggedIn, async (req, res) => {
  try{
    const studentId = parseInt(req.params.studentId);

    const scores = await getStudentScores(studentId);
    res.json(scores);
  }catch (err) {
    console.error('Errore nel caricamento dei punteggi dello studente:', err);
    res.status(500).json({ message: 'Errore del server' });
  }
  
});