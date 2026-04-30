import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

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
    console.error('Error en register:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const login = async (req, res) => {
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
    console.error('Error en login:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const perfil = async (req, res) => {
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
    console.error('Error en perfil:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const makeAdmin = async (req, res) => {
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
    console.error('Error en makeAdmin:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
export const removeAdmin = async (req, res) => {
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
    console.error('Error en removeAdmin:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

export const uploadAvatar = async (req, res) => {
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
    console.error('Error en uploadAvatar:', error);
    res.status(500).json({ msg: error.message || 'Error al subir avatar' });
  }
};

export const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    await User.findByIdAndUpdate(req.user.id, { avatar: null });
    
    res.json({ msg: 'Avatar eliminado exitosamente' });
  } catch (error) {
    console.error('Error en deleteAvatar:', error);
    res.status(500).json({ msg: 'Error al eliminar avatar' });
  }
};

export const getUserByEmail = async (req, res) => {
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
    console.error('Error en getUserByEmail:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};