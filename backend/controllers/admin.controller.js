// backend/controllers/admin.controller.js
import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Progress from '../models/Progress.js';

export const getStats = async (req, res) => {
  try {
    console.log('🔍 getStats - Iniciando...');
    
    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments({ isActive: true });
    const totalEnrollments = await Enrollment.countDocuments();
    const totalProgress = await Progress.countDocuments({ completed: true });
    const admins = await User.countDocuments({ role: 'admin' });
    
    console.log(`📊 Stats: Users=${totalUsers}, Courses=${totalCourses}, Enrollments=${totalEnrollments}, Progress=${totalProgress}, Admins=${admins}`);
    
    res.json({
      stats: {
        totalUsers,
        totalCourses,
        totalEnrollments,
        totalProgress,
        admins,
        users: totalUsers - admins
      }
    });
  } catch (error) {
    console.error('❌ Error en getStats:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
};