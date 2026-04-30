// backend/controllers/lessons.controller.js
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';

export const getLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }
    res.json({ lesson });
  } catch (error) {
    console.error('Error en getLesson:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const createLesson = async (req, res) => {
  try {

    console.log('📝 createLesson - Params:', req.params);
    console.log('📝 createLesson - Body:', req.body);
    console.log('📝 createLesson - Usuario:', req.user?.id);

    const { courseId } = req.params;
    const { title, content, videoUrl, order, duration } = req.body;

    if (!title) {
      return res.status(400).json({ msg: 'El título es requerido' });
    }
    if (!content) {
      return res.status(400).json({ msg: 'El contenido es requerido' });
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
    res.status(201).json({ msg: 'Lección creada exitosamente', lesson });
  } catch (error) {
    console.error('Error en createLesson:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const updateLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { title, content, videoUrl, order, duration } = req.body;
    
    const lesson = await Lesson.findByIdAndUpdate(
      lessonId,
      { title, content, videoUrl, order, duration },
      { new: true }
    );
    
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }
    
    res.json({ msg: 'Lección actualizada', lesson });
  } catch (error) {
    console.error('Error en updateLesson:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ msg: 'Lección no encontrada' });
    }
    
    await Progress.deleteMany({ lessonId });
    await Lesson.findByIdAndDelete(lessonId);
    
    res.json({ msg: 'Lección eliminada exitosamente' });
  } catch (error) {
    console.error('Error en deleteLesson:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};