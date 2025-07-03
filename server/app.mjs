// import
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import initPassport from './passport-config.mjs';

import authRoutes from './routes/auth.mjs';
import studentRoutes from './routes/students.mjs';
import teacherRoutes from './routes/teachers.mjs';
import assignmentRoutes from './routes/assignments.mjs';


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

//Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/assignments', assignmentRoutes);

export default app;




