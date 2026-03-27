// middlewares/error.middleware.js

// Manejador de errores global
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  // Error de MongoDB (duplicado)
  if (err.code === 11000) {
    return res.status(400).json({
      msg: 'Error de duplicado',
      error: `El campo ${Object.keys(err.keyPattern)[0]} ya está en uso`
    });
  }
  
  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      msg: 'Error de validación',
      errors
    });
  }
  
  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      msg: 'Token inválido'
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      msg: 'Token expirado'
    });
  }
  
  // Error genérico
  res.status(500).json({
    msg: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

// Middleware para rutas no encontradas (404)
const notFound = (req, res) => {
  res.status(404).json({
    msg: `Ruta no encontrada: ${req.method} ${req.url}`
  });
};

module.exports = {
  errorHandler,
  notFound
};