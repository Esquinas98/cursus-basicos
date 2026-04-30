// middlewares/auth.middleware.js
import jwt from 'jsonwebtoken';

export const verificarToken = (req, res, next) => {

  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      msg: 'Acceso denegado. Token no proporcionado' 
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (error) {
    return res.status(401).json({ 
      msg: 'Token inválido o expirado' 
    });
  }
};

export const verificarAdmin = (req, res, next) => {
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

export const verificarPropietarioOAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ msg: 'No autenticado' });
  }
  
  const userIdFromParams = req.params.id;
  const userIdFromToken = req.user.id;    
  
  if (req.user.role === 'admin' || userIdFromParams === userIdFromToken) {
    next();
  } else {
    return res.status(403).json({ 
      msg: 'No tienes permiso para realizar esta acción' 
    });
  }
};