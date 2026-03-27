// middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');

// Middleware: Verificar que el usuario está autenticado
const verificarToken = (req, res, next) => {
  // Obtener token del header
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      msg: 'Acceso denegado. Token no proporcionado' 
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Adjuntar usuario al request
    next();
  } catch (error) {
    return res.status(401).json({ 
      msg: 'Token inválido o expirado' 
    });
  }
};

// Middleware: Verificar que el usuario es administrador
const verificarAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ msg: 'No autenticado' });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      msg: 'Acceso denegado. Se requieren permisos de administrador' 
    });
  }
  
  next();
};

// Middleware: Verificar que el usuario es el propietario o admin
const verificarPropietarioOAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ msg: 'No autenticado' });
  }
  
  const userIdFromParams = req.params.id; // ID del usuario a modificar
  const userIdFromToken = req.user.id;     // ID del usuario autenticado
  
  if (req.user.role === 'admin' || userIdFromParams === userIdFromToken) {
    next();
  } else {
    return res.status(403).json({ 
      msg: 'No tienes permiso para realizar esta acción' 
    });
  }
};

module.exports = {
  verificarToken,
  verificarAdmin,
  verificarPropietarioOAdmin
};