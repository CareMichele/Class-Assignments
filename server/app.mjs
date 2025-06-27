// import
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import initPassport from './passport-config.mjs';
import { getAssignmentForStudent, getUserByEmail, getUserById, addAnswerToAssignment } from './dao.mjs';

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



export default app;