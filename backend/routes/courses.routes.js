import express from 'express';

import * as courses from '../controllers/courses.controller.js';
import * as lessons from '../controllers/lessons.controller.js';
import * as progress from '../controllers/progress.controller.js';
import * as enrollments from '../controllers/enrollments.controller.js';
import * as admin from '../controllers/admin.controller.js';

import { verificarToken, verificarAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/test-enrollment', verificarToken, async (req, res) => {
  try {
    const Enrollment = await import('../models/Enrollment.js').then(m => m.default);
    const enrollments = await Enrollment.find({ userId: req.user.id });
    res.json({ enrollments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.get('/', verificarToken, courses.getCourses);
router.get('/my-courses', verificarToken, courses.getMyCourses);  
router.get('/progress', verificarToken, progress.getProgress);
router.get('/admin/stats', verificarToken, verificarAdmin, admin.getStats);
router.get('/admin/users-with-enrollments', verificarToken, verificarAdmin, courses.getUsersWithEnrollments);
router.get('/admin/user/:userId/courses', verificarToken, verificarAdmin, courses.getUserCourses);
router.get('/lessons/:lessonId', verificarToken, lessons.getLesson);


router.get('/:id', verificarToken, courses.getCourseById);

router.post('/', verificarToken, verificarAdmin, courses.createCourse);
router.put('/:id', verificarToken, verificarAdmin, courses.updateCourse);
router.delete('/:id', verificarToken, verificarAdmin, courses.deleteCourse);
router.post('/:courseId/enroll', verificarToken, enrollments.enrollCourse);

router.post(
  '/:courseId/lessons/:lessonId/complete',
  verificarToken,
  progress.completeLesson
);

router.post('/:courseId/lessons', verificarToken, verificarAdmin, lessons.createLesson);
router.put('/:courseId/lessons/:lessonId', verificarToken, verificarAdmin, lessons.updateLesson);
router.delete('/:courseId/lessons/:lessonId', verificarToken, verificarAdmin, lessons.deleteLesson);

export default router;