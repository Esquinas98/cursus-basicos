// backend/middlewares/validation.middleware.js
const { z } = require('zod');

// ============================================
// ESQUEMAS DE VALIDACIÓN
// ============================================

// Esquema de validación para REGISTRO
const registerSchema = z.object({
  firstName: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre es muy largo'),
  lastName: z.string()
    .min(2, 'El apellido debe tener al menos 2 caracteres')
    .max(50, 'El apellido es muy largo'),
  email: z.string()
    .email('El email no tiene un formato válido')
    .min(5, 'El email es muy corto'),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(100, 'La contraseña es muy larga')
});

// Esquema de validación para LOGIN
const loginSchema = z.object({
  email: z.string()
    .email('El email no tiene un formato válido'),
  password: z.string()
    .min(1, 'La contraseña es requerida')
});

// Esquema para actualizar perfil
const updateProfileSchema = z.object({
  firstName: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .optional(),
  lastName: z.string()
    .min(2, 'El apellido debe tener al menos 2 caracteres')
    .optional(),
  email: z.string()
    .email('Email inválido')
    .optional(),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .optional()
});

// ============================================
// MIDDLEWARE DE VALIDACIÓN CORREGIDO
// ============================================

const validar = (schema, tipo = 'default') => {
  return (req, res, next) => {
    // Validación manual de campos requeridos según el tipo
    let camposRequeridos = [];
    
    // Usar el parámetro tipo para identificar qué validación hacer
    if (tipo === 'register') {
      camposRequeridos = ['firstName', 'lastName', 'email', 'password'];
    } else if (tipo === 'login') {
      camposRequeridos = ['email', 'password'];
    }
    
    const errores = [];
    
    for (const campo of camposRequeridos) {
      const valor = req.body[campo];
      if (valor === undefined || valor === null || valor === '') {
        let nombreCampo = campo;
        if (campo === 'firstName') nombreCampo = 'El nombre';
        if (campo === 'lastName') nombreCampo = 'El apellido';
        if (campo === 'email') nombreCampo = 'El email';
        if (campo === 'password') nombreCampo = 'La contraseña';
        
        errores.push({
          campo: campo,
          mensaje: `${nombreCampo} es requerido`
        });
      }
    }
    
    if (errores.length > 0) {
      return res.status(400).json({
        msg: 'Error de validación',
        errors: errores
      });
    }
    
    // Validación con Zod
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      const issues = error.issues || [];
      
      return res.status(400).json({
        msg: 'Error de validación',
        errors: issues.map(err => ({
          campo: err.path[0],
          mensaje: err.message
        }))
      });
    }
  };
};

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  validar
};