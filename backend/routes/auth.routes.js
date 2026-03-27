const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Progress = require('../models/Progress');
const Enrollment = require('../models/Enrollment');
const { validar, registerSchema, loginSchema } = require('../middlewares/validation.middleware');
const { verificarToken, verificarAdmin } = require('../middlewares/auth.middleware');
const { upload, cloudinary } = require('../config/cloudinary');

const router = express.Router();


router.get('/test', (req, res) => {
  res.json({ msg: 'Ruta de autenticación funcionando ✅' });
});

router.post('/register', validar(registerSchema, 'register'), async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    console.log('📝 Registrando usuario:', { firstName, lastName, email });

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ msg: 'El email ya está registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    await user.save();

    res.status(201).json({
      msg: 'Usuario creado exitosamente',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        avatar: user.avatar || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ Error en registro:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});


router.post('/login', validar(loginSchema, 'login'), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ msg: 'Credenciales inválidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ msg: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      msg: 'Login exitoso',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        avatar: user.avatar || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});


router.get('/perfil', verificarToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    res.json({ 
      user: {
        ...user.toObject(),
        fullName: `${user.firstName} ${user.lastName}`
      }
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});


router.get('/admin/usuarios', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    const usersWithFullName = users.map(user => ({
      ...user.toObject(),
      fullName: `${user.firstName} ${user.lastName}`
    }));
    res.json({ users: usersWithFullName });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Buscar usuario por email
router.get('/admin/user/:email', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { email } = req.params;
    const user = await User.findOne({ email: email.toLowerCase() }).select('-password');
    
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    
    res.json({ 
      user: {
        ...user.toObject(),
        fullName: `${user.firstName} ${user.lastName}`
      }
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});

// Hacer admin a un usuario
router.post('/make-admin', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ msg: 'Email es requerido' });
    }
    
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { $set: { role: 'admin' } },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    
    res.json({ 
      msg: `Usuario ${user.firstName} ${user.lastName} ahora es administrador`,
      user: { 
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email, 
        role: user.role,
        avatar: user.avatar || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});


router.post('/remove-admin', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ msg: 'Email es requerido' });
    }
    
    if (email.toLowerCase() === req.user.email.toLowerCase()) {
      return res.status(400).json({ msg: 'No puedes quitarte admin a ti mismo' });
    }
    
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { $set: { role: 'user' } },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    
    res.json({ 
      msg: `Usuario ${user.firstName} ${user.lastName} ya no es administrador`,
      user: { 
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email, 
        role: user.role,
        avatar: user.avatar || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
});


router.delete('/admin/user/:userId', verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('🔍 Intentando eliminar usuario:', userId);
    
    if (userId === req.user.id) {
      return res.status(400).json({ msg: 'No puedes eliminarte a ti mismo' });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    
    console.log('✅ Usuario encontrado:', user.email);
    

    const progressDeleted = await Progress.deleteMany({ userId });
    console.log(`🗑️ Progresos eliminados: ${progressDeleted.deletedCount}`);
    
   
    const enrollmentsDeleted = await Enrollment.deleteMany({ userId });
    console.log(`🗑️ Inscripciones eliminadas: ${enrollmentsDeleted.deletedCount}`);
    

    await User.findByIdAndDelete(userId);
    console.log('✅ Usuario eliminado');
    
    res.json({ msg: `Usuario ${user.email} eliminado exitosamente` });
  } catch (error) {
    console.error('❌ Error detallado:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
});


router.post('/avatar', verificarToken, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: 'No se ha subido ninguna imagen' });
    }
    
    const avatarUrl = req.file.path;
    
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
    console.error('❌ Error:', error);
    res.status(500).json({ msg: error.message || 'Error al subir avatar' });
  }
});


router.delete('/avatar', verificarToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (user.avatar) {
      const publicId = user.avatar.split('/').slice(-2).join('/').split('.')[0];
      await cloudinary.uploader.destroy(`avatars/${publicId}`);
    }
    
    await User.findByIdAndUpdate(req.user.id, { avatar: null });
    
    res.json({ msg: 'Avatar eliminado exitosamente' });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ msg: 'Error al eliminar avatar' });
  }
});

module.exports = router;