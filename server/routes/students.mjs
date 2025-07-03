import express from 'express';

import { isLoggedIn } from '../middleware/auth.mjs';
import { getAllStudents, getAssignmentForStudent, getStudentScores } from '../dao.mjs';

const router = express.Router();

router.get('/', isLoggedIn, async (req, res) => {
  try {
    const students = await getAllStudents();
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/:studentId/assignments', isLoggedIn, async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);

    if (req.user.role !== 'student' || req.user.id !== studentId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const assignmentForStudent = await getAssignmentForStudent(studentId);
    res.json(assignmentForStudent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/:studentId/scores', isLoggedIn, async (req, res) => {
  try{
    const studentId = parseInt(req.params.studentId);
    if (req.user.role !== 'student' || req.user.id !== studentId) {
      return res.status(403).json({ message: 'Forbidden' }); 
    }
    const scores = await getStudentScores(studentId);
    res.json(scores);
  }catch (err) {
    console.error('Error loading student scores:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;