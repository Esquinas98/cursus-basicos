import { z } from 'zod';

export const registerSchema = z.object({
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

export const loginSchema = z.object({
  email: z.string()
    .email('El email no tiene un formato válido'),
  password: z.string()
    .min(1, 'La contraseña es requerida')
});

export const updateProfileSchema = z.object({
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


export const validar = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      const errors = error.issues.map(err => ({
        campo: err.path[0],
        mensaje: err.message
      }));
      
      return res.status(400).json({
        msg: 'Error de validación',
        errors
      });
    }
  };
};