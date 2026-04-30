// backend/controllers/enrollments.controller.js
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';

export const enrollCourse = async (req, res) => {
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
    
    res.status(201).json({ msg: 'Inscripción exitosa', enrollment });
  } catch (error) {
    console.error('Error en enrollCourse:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};