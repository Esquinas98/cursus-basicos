
// backend/check-users.js
require('dotenv').config();
const mongoose = require('mongoose');

async function checkUsers() {
  try {
    console.log('🔄 Conectando a MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado a MongoDB');
    
    const User = require('./models/User');
    const users = await User.find();
    
    console.log(`\n📊 Total de usuarios: ${users.length}`);
    
    if (users.length === 0) {
      console.log('❌ No hay usuarios en la base de datos');
    } else {
      console.log('📋 Lista de usuarios:');
      users.forEach(user => {
        console.log(`   - ${user.email} | Rol: ${user.role} | ID: ${user._id}`);
        console.log(`     Creado: ${user.createdAt || 'No disponible'}`);
      });
    }
    
    await mongoose.disconnect();
    console.log('\n✅ Desconectado');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkUsers();