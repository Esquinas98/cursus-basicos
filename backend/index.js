const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');
const { errorHandler, notFound } = require('./middlewares/error.middleware');

// Verificar variables de entorno
if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI no está definida');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET no está definida');
  process.exit(1);
}

async function startServer() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Base de datos conectada');

    // Cargar modelo
    const User = require('./models/User');
    console.log('✅ Modelo User cargado correctamente');

    // Importar rutas
    const authRoutes = require('./routes/auth.routes');
    const coursesRoutes = require('./routes/courses.routes');

    const app = express();

    // Middlewares globales
    app.use(cors());
    app.use(express.json());

    // Logging de peticiones
    app.use((req, res, next) => {
      console.log(`📨 ${req.method} ${req.path}`);
      next();
    });

    // Rutas públicas
    app.get('/', (req, res) => {
      res.json({
        msg: 'Servidor funcionando 🚀',
        endpoints: {
          publicos: {
            test: 'GET /api/auth/test',
            register: 'POST /api/auth/register',
            login: 'POST /api/auth/login'
          },
          protegidos: {
            perfil: 'GET /api/auth/perfil (requiere token)',
            admin: 'GET /api/auth/admin/usuarios (requiere rol admin)',
            cursos: 'GET /api/courses (requiere token)'
          }
        }
      });
    });

    // Rutas de autenticación
    app.use('/api/auth', authRoutes);
    
    // Rutas de cursos
    app.use('/api/courses', coursesRoutes);
    console.log('✅ Rutas de cursos cargadas en /api/courses');

    // Manejadores de errores (SIEMPRE al final)
    app.use(notFound);      // 404 - Ruta no encontrada
    app.use(errorHandler);  // 500 - Error global

    // Iniciar servidor
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Servidor en http://localhost:${PORT}`);
      console.log(`📝 Endpoints disponibles:`);
      console.log(`   POST http://localhost:${PORT}/api/auth/register`);
      console.log(`   POST http://localhost:${PORT}/api/auth/login`);
      console.log(`   GET  http://localhost:${PORT}/api/auth/perfil (requiere token)`);
      console.log(`   GET  http://localhost:${PORT}/api/courses (requiere token)`);
    });

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

startServer();