import express from 'express';
import { isLoggedIn } from '../middleware/auth.mjs';
import {getAssignmentsByTeacherId,checkGroupConstraints,getClassStatusAllStudents} from '../dao.mjs';

const router = express.Router();

router.get('/:teacherId/assignments', isLoggedIn, async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);

    if (req.user.role !== 'teacher' || req.user.id !== teacherId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const assignments = await getAssignmentsByTeacherId(teacherId);
    res.json(assignments);
  } catch (err) {
    console.error('Error loading assignments:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:teacherId/validate-group', isLoggedIn, async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const { studentIds } = req.body;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length < 2 || studentIds.length > 6) {
      return res.status(400).json({ 
        valid: false, 
        message: 'Group must contain between 2 and 6 students'
      });
    }

    const violations = await checkGroupConstraints(teacherId, studentIds);
    
    if (violations.length > 0) {
      return res.json({
        valid: false,
        message: `The following students have already collaborated together in 2+ assignments: ${violations.join(', ')}`
      });
    }

    res.json({ 
      valid: true, 
      message: 'Valid group'
    });

  } catch (err) {
    console.error('Group validation error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:teacherId/class-status', isLoggedIn, async (req, res) => {
  try {
    const teacherId = parseInt(req.params.teacherId);
    const classStatus = await getClassStatusAllStudents(teacherId);
    if (req.user.role !== 'teacher' || req.user.id !== parseInt(req.params.teacherId)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(classStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;