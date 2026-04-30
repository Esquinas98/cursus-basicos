import express from 'express';
import { register, login, perfil, makeAdmin, removeAdmin } from '../controllers/auth.controller.js';
import { verificarToken, verificarAdmin } from '../middlewares/auth.middleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/perfil', verificarToken, perfil);

router.post('/avatar', verificarToken, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: 'No se ha subido ninguna imagen' });
    }
    const avatarUrl = `/uploads/${req.file.filename}`;

    const User = await import('../models/User.js').then(m => m.default);
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password');
    
    res.json({
      msg: 'Avatar actualizado exitosamente',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Error en avatar:', error);
    res.status(500).json({ msg: error.message || 'Error al subir avatar' });
  }
});

router.delete('/avatar', verificarToken, async (req, res) => {
  try {
    const User = await import('../models/User.js').then(m => m.default);
    await User.findByIdAndUpdate(req.user.id, { avatar: null });
    res.json({ msg: 'Avatar eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar avatar:', error);
    res.status(500).json({ msg: 'Error al eliminar avatar' });
  }
});


router.get('/admin/user/:email', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { email } = req.params;
    console.log(`🔍 Buscando usuario por email: ${email}`);
    
    const User = await import('../models/User.js').then(m => m.default);
    const user = await User.findOne({ email: email.toLowerCase() }).select('-password');
    
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    
    res.json({ 
      user: {
        id: user._id,
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Error en admin/user/:email:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});


router.delete('/admin/user/:userId', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`🔍 Eliminando usuario: ${userId}`);
    
    if (userId === req.user.id) {
      return res.status(400).json({ msg: 'No puedes eliminarte a ti mismo' });
    }
    
    const User = await import('../models/User.js').then(m => m.default);
    const Progress = await import('../models/Progress.js').then(m => m.default);
    const Enrollment = await import('../models/Enrollment.js').then(m => m.default);
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    
    await Progress.deleteMany({ userId });
    await Enrollment.deleteMany({ userId });
    await User.findByIdAndDelete(userId);
    
    res.json({ msg: `Usuario ${user.email} eliminado exitosamente` });
  } catch (error) {
    console.error('❌ Error al eliminar usuario:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
});


router.post('/make-admin', verificarToken, verificarAdmin, makeAdmin);
router.post('/remove-admin', verificarToken, verificarAdmin, removeAdmin);

export default router;