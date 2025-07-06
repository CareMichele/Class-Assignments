import express from 'express';
import { isLoggedIn } from '../middleware/auth.mjs';
import { addAssignment, addAnswerToAssignment, updateAssignmentScore, getAssignmentById } from '../dao.mjs';

const router = express.Router();


router.post('/', isLoggedIn, async (req, res) => {
  try{
    const { question, studentIds } = req.body;
    const teacherId = req.user.id; 
    const status = 'open';

    if (!question || !studentIds || studentIds.length < 2 || studentIds.length > 6) {
      return res.status(400).json({ message: 'Question and 2-6 students are required' });
    }

    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Only teachers can create assignments' });
    }

    const newAssignment = await addAssignment(question, studentIds, teacherId, status);
    res.status(201).json({ message: 'Assignment created successfully', assignment: newAssignment });

  }catch (err) {
    console.error('Assignment creation error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


router.put('/:assignmentId/answer', isLoggedIn, async (req, res) => {
  const { assignmentId } = req.params;
  const { answer } = req.body;

  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Only students can submit answers' });
  }

  if (!answer || answer.trim() === '') {
    return res.status(400).json({ message: 'Answer is required' });
  }

  try {
    const result = await addAnswerToAssignment(assignmentId, req.user.id, answer);
    res.json({ message: 'Answer submitted successfully', assignmentId, result });
  } catch (err) {
    console.error(err);

    if (err.message.includes('Assignment not found or already closed')) {
      return res.status(409).json({ message: 'This assignment has been closed and no longer accepts answers' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/:assignmentId/evaluation', isLoggedIn, async (req, res) => {
  const { assignmentId } = req.params;
  const { score } = req.body;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Only teachers can evaluate assignments' });
  } 

  if (typeof score !== 'number' || score < 0 || score > 30) {
    return res.status(400).json({ message: 'Score must be a number between 0 and 30 ' });
  }

  try {
    const ris = await updateAssignmentScore(assignmentId, score);
    if (!ris) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    res.json({ message: 'Score assigned successfully', assignmentId, score });
  } catch (err) {
    console.error('Error during score assignment:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:assignmentId/check-answer', isLoggedIn, async (req, res) => {
  const { assignmentId } = req.params;
  const { answer } = req.body;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Only teachers can check answers' });
  }

  try{
    const assignment = await getAssignmentById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if(assignment.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only check answers for your own assignments' });
    }

    const isSame = (assignment.answer || '').trim().toLowerCase() === (answer || '').trim().toLowerCase();


    res.json({ 
      message: isSame ? 'Answer unchanged' : 'Answer has been modified', 
      isSame: isSame, 
      currentAnswer: assignment.answer 
    });
  }
  catch (err) {
    console.error('Error checking answer:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
