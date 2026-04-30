import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

import { errorHandler, notFound } from './middlewares/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import coursesRoutes from './routes/courses.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI no está definida');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET no está definida');
  process.exit(1);
}

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Base de datos conectada');

    const app = express();


    app.use(cors());
    app.use(express.json());

    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

    app.use((req, res, next) => {
      console.log(`📨 ${req.method} ${req.path}`);
      next();
    });

   
    app.get('/', (req, res) => {
      res.json({
        msg: 'Servidor funcionando',
        endpoints: {
          auth: '/api/auth',
          courses: '/api/courses',
        }
      });
    });

  
    app.use('/api/auth', authRoutes);
    app.use('/api/courses', coursesRoutes);
    

  
    app.use(notFound);
    app.use(errorHandler);

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`);
      console.log(` Endpoints disponibles:`);
      console.log(`   POST http://localhost:${PORT}/api/auth/register`);
      console.log(`   POST http://localhost:${PORT}/api/auth/login`);
      console.log(`   GET  http://localhost:${PORT}/api/courses`);
      console.log(`   GET  http://localhost:${PORT}/api/favorites`);
    });

  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

startServer();