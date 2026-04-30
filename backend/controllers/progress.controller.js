// backend/controllers/progress.controller.js
import Progress from '../models/Progress.js';
import Lesson from '../models/Lesson.js';

export const getProgress = async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.user.id })
      .populate('lessonId', 'title courseId')
      .sort('-completedAt');
    
    res.json({ progress });
  } catch (error) {
    console.error('Error en getProgress:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const completeLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const userId = req.user.id;
    
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }
    
    const progress = await Progress.findOneAndUpdate(
      { userId, lessonId },
      { completed: true, completedAt: new Date() },
      { upsert: true, new: true }
    );
    
    res.json({ msg: 'Lección completada', progress });
  } catch (error) {
    console.error('Error en completeLesson:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};