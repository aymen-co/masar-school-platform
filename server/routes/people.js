import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  importStudents,
  listClasses,
  listStudents,
  listTeachers,
  listTimetable,
  myStudent,
} from '../controllers/peopleController.js';

const router = express.Router();
router.use(requireAuth);

router.get('/classes', listClasses);
router.get('/students', requireRole('schooladmin', 'teacher'), listStudents);
router.post('/students/import', requireRole('schooladmin'), importStudents);
router.get('/teachers', requireRole('schooladmin'), listTeachers);
router.get('/timetable', requireRole('teacher', 'student'), listTimetable);
router.get('/me/student', requireRole('student'), myStudent);

export default router;
