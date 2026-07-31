const mongoose = require('mongoose');
require('dotenv').config();

console.log('📡 Testing MongoDB connection...');
console.log('🔗 URI:', process.env.MONGODB_URI);
console.log('');

async function test() {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ CONNECTED SUCCESSFULLY!');
    console.log('📦 Database:', conn.connection.name);
    console.log('🔗 Host:', conn.connection.host);
    process.exit(0);
  } catch (error) {
    console.error('❌ CONNECTION FAILED!');
    console.error('Error:', error.message);
    console.log('');
    console.log('💡 Check:');
    console.log('1. Username: Anjali (capital A)');
    console.log('2. Password is correct');
    console.log('3. Network Access allows 0.0.0.0/0');
    process.exit(1);
  }
}

test();