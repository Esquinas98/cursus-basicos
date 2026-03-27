// backend/routes/courses.routes.js
const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Progress = require('../models/Progress');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const { verificarToken, verificarAdmin } = require('../middlewares/auth.middleware');

// ============================================
// RUTAS ESPECÍFICAS (DEBEN IR PRIMERO)
// ============================================

// Ruta de prueba
router.get('/test', verificarToken, (req, res) => {
  res.json({ msg: 'Ruta de cursos funcionando ✅' });
});

// Obtener progreso del usuario
router.get('/progress', verificarToken, async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.user.id })
      .populate('lessonId', 'title courseId')
      .sort('-completedAt');

    res.json({ progress });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Ver mis cursos inscritos
router.get('/my-courses', verificarToken, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user.id })
      .populate('courseId')
      .sort('-enrolledAt');
    
    const courses = enrollments.map(e => e.courseId);
    
    res.json({ courses });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS CON PARÁMETROS (DESPUÉS DE LAS ESPECÍFICAS)
// ============================================

// Obtener todos los cursos activos
router.get('/', verificarToken, async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true }).select('-__v');
    res.json({ courses });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Obtener un curso con sus lecciones
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).select('-__v');
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }

    const lessons = await Lesson.find({ courseId: course._id })
      .sort({ order: 1 })
      .select('-__v');

    const progress = await Progress.find({
      userId: req.user.id,
      lessonId: { $in: lessons.map(l => l._id) }
    });

    const progressMap = {};
    progress.forEach(p => {
      progressMap[p.lessonId.toString()] = p.completed;
    });

    const lessonsWithProgress = lessons.map(lesson => ({
      ...lesson.toObject(),
      completed: progressMap[lesson._id.toString()] || false
    }));

    res.json({
      course,
      lessons: lessonsWithProgress,
      totalLessons: lessons.length,
      completedLessons: progress.length
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Inscribirse a un curso
router.post('/:courseId/enroll', verificarToken, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }
    
    const existing = await Enrollment.findOne({ userId, courseId });
    if (existing) {
      return res.status(400).json({ msg: 'Ya estás inscrito en este curso' });
    }
    
    const enrollment = new Enrollment({ userId, courseId });
    await enrollment.save();
    
    res.status(201).json({ 
      msg: 'Inscripción exitosa', 
      enrollment 
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS DE PROGRESO CON PARÁMETROS
// ============================================

// Marcar lección como completada
router.post('/:courseId/lessons/:lessonId/complete', verificarToken, async (req, res) => {
  try {
    const { lessonId } = req.params;
    const userId = req.user.id;

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }

    const progress = await Progress.findOneAndUpdate(
      { userId, lessonId },
      {
        completed: true,
        completedAt: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      msg: 'Lección completada',
      progress
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS DE ADMIN (solo administradores)
// ============================================

// Crear curso (solo admin)
router.post('/', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { title, description, image } = req.body;

    const course = new Course({
      title,
      description,
      image: image || 'https://via.placeholder.com/300x200?text=Curso'
    });

    await course.save();

    res.status(201).json({
      msg: 'Curso creado exitosamente',
      course
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Crear lección en un curso (solo admin)
router.post('/:courseId/lessons', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, content, videoUrl, order, duration } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }

    const lesson = new Lesson({
      title,
      content,
      videoUrl: videoUrl || '',
      order: order || 0,
      duration: duration || 0,
      courseId
    });

    await lesson.save();

    res.status(201).json({
      msg: 'Lección creada exitosamente',
      lesson
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS DE ADMIN - ESTADÍSTICAS Y REPORTES
// ============================================

// Obtener estadísticas generales (solo admin)
router.get('/admin/stats', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments({ isActive: true });
    const totalEnrollments = await Enrollment.countDocuments();
    const totalProgress = await Progress.countDocuments({ completed: true });
    
    const admins = await User.countDocuments({ role: 'admin' });
    const users = totalUsers - admins;
    
    const topCourses = await Enrollment.aggregate([
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' }
    ]);
    
    res.json({
      stats: { totalUsers, totalCourses, totalEnrollments, totalProgress, admins, users },
      topCourses: topCourses.map(item => ({ title: item.course.title, enrollments: item.count }))
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Ver cursos de un usuario específico (admin)
router.get('/admin/user/:userId/courses', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const enrollments = await Enrollment.find({ userId })
      .populate('courseId')
      .sort('-enrolledAt');
    
    const coursesWithProgress = await Promise.all(enrollments.map(async (enrollment) => {
      const lessons = await Lesson.find({ courseId: enrollment.courseId._id });
      const completedLessons = await Progress.countDocuments({
        userId,
        lessonId: { $in: lessons.map(l => l._id) },
        completed: true
      });
      
      return {
        course: enrollment.courseId,
        enrolledAt: enrollment.enrolledAt,
        status: enrollment.status,
        totalLessons: lessons.length,
        completedLessons,
        progress: lessons.length > 0 ? (completedLessons / lessons.length) * 100 : 0
      };
    }));
    
    res.json({ courses: coursesWithProgress });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Ver todos los usuarios con sus inscripciones (admin)
router.get('/admin/users-with-enrollments', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    const usersWithEnrollments = await Promise.all(users.map(async (user) => {
      const enrollments = await Enrollment.find({ userId: user._id })
        .populate('courseId');
      
      return {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        totalCourses: enrollments.length,
        completedCourses: enrollments.filter(e => e.status === 'completed').length,
        courses: enrollments.map(e => ({
          id: e.courseId._id,
          title: e.courseId.title,
          enrolledAt: e.enrolledAt,
          status: e.status
        }))
      };
    }));
    
    res.json({ users: usersWithEnrollments });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS DE ADMIN - EDITAR Y ELIMINAR CURSOS
// ============================================

// Actualizar curso (solo admin)
router.put('/:id', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, image, isActive } = req.body;
    
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }
    
    if (title) course.title = title;
    if (description) course.description = description;
    if (image !== undefined) course.image = image;
    if (isActive !== undefined) course.isActive = isActive;
    
    await course.save();
    
    res.json({
      msg: 'Curso actualizado exitosamente',
      course
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Eliminar curso (solo admin)
router.delete('/:id', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }
    
    await Lesson.deleteMany({ courseId: id });
    
    const lessons = await Lesson.find({ courseId: id });
    const lessonIds = lessons.map(l => l._id);
    await Progress.deleteMany({ lessonId: { $in: lessonIds } });
    
    await Enrollment.deleteMany({ courseId: id });
    
    await Course.findByIdAndDelete(id);
    
    res.json({
      msg: 'Curso y todas sus lecciones eliminados exitosamente'
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// ============================================
// RUTAS DE ADMIN - EDITAR Y ELIMINAR LECCIONES
// ============================================

// Actualizar lección (solo admin)
router.put('/:courseId/lessons/:lessonId', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { title, content, videoUrl, order, duration } = req.body;
    
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }
    
    if (title) lesson.title = title;
    if (content) lesson.content = content;
    if (videoUrl !== undefined) lesson.videoUrl = videoUrl;
    if (order !== undefined) lesson.order = order;
    if (duration !== undefined) lesson.duration = duration;
    
    await lesson.save();
    
    res.json({
      msg: 'Lección actualizada exitosamente',
      lesson
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Eliminar lección (solo admin)
router.delete('/:courseId/lessons/:lessonId', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { lessonId } = req.params;
    
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }
    
    // Eliminar progresos de esta lección
    await Progress.deleteMany({ lessonId });
    
    // Eliminar la lección
    await Lesson.findByIdAndDelete(lessonId);
    
    res.json({
      msg: 'Lección eliminada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

module.exports = router;