// backend/controllers/courses.controller.js
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';
import Enrollment from '../models/Enrollment.js';

export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true });
    res.json({ courses });
  } catch (error) {
    console.error('Error en getCourses:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🔍 getCourseById - ID:', id);
    
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }

    const lessons = await Lesson.find({ courseId: id }).sort({ order: 1 });
    console.log(`📚 Lecciones encontradas: ${lessons.length}`);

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
    console.error('❌ Error en getCourseById:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const createCourse = async (req, res) => {
  try {
    const { title, description, image } = req.body;
    const course = new Course({ title, description, image });
    await course.save();
    res.status(201).json({ msg: 'Curso creado exitosamente', course });
  } catch (error) {
    console.error('Error en createCourse:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, image, isActive } = req.body;
    
    const course = await Course.findByIdAndUpdate(
      id,
      { title, description, image, isActive },
      { new: true }
    );
    
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }
    
    res.json({ msg: 'Curso actualizado', course });
  } catch (error) {
    console.error('Error en updateCourse:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const deleteCourse = async (req, res) => {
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
    
    res.json({ msg: 'Curso eliminado exitosamente' });
  } catch (error) {
    console.error('Error en deleteCourse:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const getMyCourses = async (req, res) => {
  try {
    console.log('🔍 getMyCourses - Usuario ID:', req.user?.id);
    
    const enrollments = await Enrollment.find({ userId: req.user.id });
    console.log(`📊 Inscripciones encontradas: ${enrollments.length}`);
    
    if (enrollments.length === 0) {
      return res.json({ courses: [] });
    }
    
    const courseIds = enrollments.map(e => e.courseId);
    const courses = await Course.find({ _id: { $in: courseIds }, isActive: true });
    
    res.json({ courses });
  } catch (error) {
    console.error('❌ Error en getMyCourses:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
};


export const getUsersWithEnrollments = async (req, res) => {
  try {
    console.log('🔍 getUsersWithEnrollments - Iniciando...');
    
    const User = await import('../models/User.js').then(m => m.default);
    const Enrollment = await import('../models/Enrollment.js').then(m => m.default);
    const Progress = await import('../models/Progress.js').then(m => m.default);
    
    const users = await User.find().select('-password');
    console.log(`📊 Usuarios encontrados: ${users.length}`);
    
    const usersWithEnrollments = await Promise.all(users.map(async (user) => {
      const enrollments = await Enrollment.find({ userId: user._id })
        .populate('courseId');
      
      const completedLessons = await Progress.countDocuments({ 
        userId: user._id, 
        completed: true 
      });
      
      return {
        id: user._id,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
        totalCourses: enrollments.length,
        completedLessons: completedLessons,
        courses: enrollments.map(e => ({
          id: e.courseId?._id || e.courseId,
          title: e.courseId?.title || 'Curso no encontrado',
          enrolledAt: e.enrolledAt,
          status: e.status
        }))
      };
    }));
    
    res.json({ users: usersWithEnrollments });
  } catch (error) {
    console.error('❌ Error en getUsersWithEnrollments:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
};

export const getUserCourses = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`🔍 Buscando cursos del usuario: ${userId}`);
    
    const Enrollment = await import('../models/Enrollment.js').then(m => m.default);
    const Course = await import('../models/Course.js').then(m => m.default);
    const Lesson = await import('../models/Lesson.js').then(m => m.default);
    const Progress = await import('../models/Progress.js').then(m => m.default);
    
    const enrollments = await Enrollment.find({ userId }).populate('courseId');
    
    const courses = await Promise.all(enrollments.map(async (e) => {
      const lessons = await Lesson.find({ courseId: e.courseId._id });
      const lessonIds = lessons.map(l => l._id);
      
      const completedCount = await Progress.countDocuments({
        userId,
        lessonId: { $in: lessonIds },
        completed: true
      });
      
      const totalLessons = lessons.length;
      const progress = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;
      
      return {
        course: {
          _id: e.courseId._id,
          title: e.courseId.title,
          description: e.courseId.description
        },
        enrolledAt: e.enrolledAt,
        status: progress === 100 ? 'completed' : 'active',
        totalLessons: totalLessons,
        completedLessons: completedCount,
        progress: progress
      };
    }));
    
    res.json({ courses });
  } catch (error) {
    console.error('Error en getUserCourses:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
};