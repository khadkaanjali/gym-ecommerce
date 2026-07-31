const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const products = [
  {
    name: 'Premium Dumbbell Set 2-20kg',
    description: 'High quality chrome plated dumbbell set perfect for home gym. Includes weight plates and handles.',
    price: 4500,
    category: 'Dumbbells',
    image: 'https://i5.walmartimages.com/seo/Weider-Rubber-Hex-Dumbbell-60-lbs-Sold-Individually_7c660329-1396-48b1-bef3-4d4f5fb7cb48.f6ebdbf21ba2e6054ab72e3e38be2c1a.jpeg?odnHeight=768&odnWidth=768&odnBg=FFFFFF',
    stock: 15,
    rating: 4.8,
    numReviews: 45
  },
  {
    name: 'Adjustable Kettlebell 8kg',
    description: 'Versatile kettlebell for full body workouts. Adjustable weight from 4-8kg.',
    price: 2800,
    category: 'Kettlebells',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQX-GV8P8NnvfzOFJeJ0tzuJoA15kQxh2YXALWBAiqclKX2YKILy9X6XLFD&s=10',
    stock: 20,
    rating: 4.6,
    numReviews: 32
  },
  {
    name: 'Professional Yoga Mat',
    description: 'Non-slip, eco-friendly yoga mat. Perfect for yoga, pilates, and stretching exercises.',
    price: 1200,
    category: 'Yoga Mats',
    image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=500',
    stock: 30,
    rating: 4.7,
    numReviews: 58
  },
  {
    name: 'Resistance Bands Set - 5 Levels',
    description: 'Complete set of 5 resistance bands with different tension levels. Perfect for strength training.',
    price: 850,
    category: 'Resistance Bands',
    image: 'https://png.pngtree.com/png-clipart/20231108/original/pngtree-resistance-bands-png-image_13517476.png',
    stock: 40,
    rating: 4.5,
    numReviews: 67
  },
  {
    name: 'Premium Gym Gloves',
    description: 'Breathable, padded gym gloves with wrist support. Protects hands during heavy lifting.',
    price: 650,
    category: 'Gym Gloves',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-p8bkapP5l_S47-XYD1UDI6Lj0GRjVQV-0bb5IVh_I91oBr_ekYB5Qiqj&s=10',
    stock: 25,
    rating: 4.4,
    numReviews: 28
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Double-walled insulated water bottle. Keeps drinks cold for 24 hours and hot for 12 hours.',
    price: 950,
    category: 'Water Bottles',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
    stock: 50,
    rating: 4.9,
    numReviews: 72
  },
  {
    name: 'Professional Weight Lifting Belt',
    description: 'Premium leather weight lifting belt with double stitching. Provides excellent lower back support.',
    price: 1800,
    category: 'Weight Belts',
    image: 'https://uk.gymreapers.com/cdn/shop/files/StrengthKit_Layered_Rust_02_1.jpg?v=1765213224&width=2000',
    stock: 15,
    rating: 4.7,
    numReviews: 34
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log('✅ Database seeded successfully!');
    console.log(`📦 ${products.length} products added to database`);
    process.exit();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();