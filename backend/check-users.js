import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

async function checkUsers() {
  try {
    console.log('🔄 Conectando a MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado a MongoDB');
    
    const users = await User.find();
    
    console.log(`\n📊 Total de usuarios: ${users.length}`);
    
  } catch (error) {
    console.error(error);
  }
}

checkUsers();