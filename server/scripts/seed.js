import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Coupon from '../models/Coupon.js';

dotenv.config();

const categories = [
  {
    name: 'Sparkling Botanicals',
    slug: 'sparkling-botanicals',
    description: 'Refreshing carbonated botanical infusions crafted with organic herbs and floral extracts.',
    image: 'https://images.unsplash.com/photo-1546842931-886c185b4c8c?auto=format&fit=crop&w=600&q=80',
    isActive: true
  },
  {
    name: 'Fruit Infusions',
    slug: 'fruit-infusions',
    description: 'Crisp cold-pressed fruit extracts combined with premium pure spring water.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    isActive: true
  },
  {
    name: 'Wellness Tonics',
    slug: 'wellness-tonics',
    description: 'Prebiotic, probiotic, and adaptogen enriched formulas to nurture your mind and body.',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
    isActive: true
  }
];

const coupons = [
  {
    code: 'WELCOME10',
    discountType: 'percentage',
    discountAmount: 10,
    minPurchase: 0,
    expiryDate: new Date('2027-12-31'),
    isActive: true,
    usageLimit: 500
  },
  {
    code: 'NECTAR5',
    discountType: 'fixed',
    discountAmount: 5.0,
    minPurchase: 20.0,
    expiryDate: new Date('2027-12-31'),
    isActive: true,
    usageLimit: 300
  }
];

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to Database. Clearing existing records...');

    // Clear DB
    await User.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});
    await Coupon.deleteMany({});

    console.log('Inserting default users...');
    // Create Default Users
    // adminpassword
    const adminUser = await User.create({
      name: 'Nectar Admin',
      email: 'admin@nectar.com',
      password: 'adminpassword',
      role: 'admin',
      addresses: [
        {
          street: '777 Botanical Way',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA',
          isDefault: true
        }
      ]
    });

    // userpassword
    const standardUser = await User.create({
      name: 'Jane Doe',
      email: 'user@nectar.com',
      password: 'userpassword',
      role: 'user',
      addresses: [
        {
          street: '123 Peach Street',
          city: 'Atlanta',
          state: 'GA',
          zipCode: '30303',
          country: 'USA',
          isDefault: true
        }
      ]
    });

    console.log('Inserting categories...');
    const insertedCategories = await Category.insertMany(categories);
    const botId = insertedCategories[0]._id;
    const fruitId = insertedCategories[1]._id;
    const tonicId = insertedCategories[2]._id;

    console.log('Inserting products...');
    const products = [
      {
        name: 'Lumina Blossom',
        slug: 'lumina-blossom',
        description: 'A glowing, premium sparkling botanical tonic infused with organic English lavender, damask rose hydrosols, and a hint of wild clover honey. Sip to relax, center your mind, and experience the calming embrace of lavender blooms.',
        shortDescription: 'Sparkling botanical tonic with English lavender, damask rose, and wild honey.',
        price: 4.99,
        discountPrice: 4.49,
        stock: 120,
        sku: 'NEC-100293',
        images: ['/uploads/can_lavender.png'], // Local URL fallback
        category: botId,
        ingredients: ['Carbonated Spring Water', 'Organic English Lavender Extract', 'Organic Damask Rose Hydrosol', 'Wild Clover Honey', 'Lemon Juice Concentrate', 'L-Theanine'],
        nutrition: {
          calories: 15,
          sugar: 3,
          carbs: 4,
          fat: 0,
          protein: 0
        },
        themeColor: 'lavender',
        flavorProfile: 'Floral, Crisp, Botanical'
      },
      {
        name: 'Golden Sol',
        slug: 'golden-sol',
        description: 'Bask in the warmth of sun-drenched Georgia peaches mixed with bright marigold extracts and pure sparkling spring water. Sweetened lightly with organic agave nectar and fortified with chicory root prebiotics.',
        shortDescription: 'Agave-sweetened organic peach fizz loaded with prebiotic fiber.',
        price: 4.99,
        discountPrice: 0,
        stock: 85,
        sku: 'NEC-293847',
        images: ['/uploads/can_peach.png'],
        category: fruitId,
        ingredients: ['Filtered Carbonated Water', 'Organic Peach Juice Concentrate', 'Organic Marigold Extract', 'Organic Agave Nectar', 'Chicory Root Inulin', 'Citric Acid'],
        nutrition: {
          calories: 25,
          sugar: 5,
          carbs: 6,
          fat: 0,
          protein: 0
        },
        themeColor: 'peach',
        flavorProfile: 'Sweet, Sun-Drenched, Zesty'
      },
      {
        name: 'Zest Waves',
        slug: 'zest-waves',
        description: 'Experience the electric current of cold-pressed organic lemons, crushed fiery ginger root, and premium Japanese yuzu. Formulated with ginseng adaptogens to deliver clean, natural afternoon energy.',
        shortDescription: 'Lemon-ginger sparkling adaptogen elixir with Japanese yuzu.',
        price: 4.99,
        discountPrice: 0,
        stock: 150,
        sku: 'NEC-394857',
        images: ['/uploads/can_lemon.png'],
        category: tonicId,
        ingredients: ['Carbonated Spring Water', 'Cold-Pressed Lemon Juice', 'Organic Ginger Juice', 'Yuzu Extract', 'Organic Panax Ginseng Extract', 'Stevia Leaf Extract'],
        nutrition: {
          calories: 5,
          sugar: 0,
          carbs: 1,
          fat: 0,
          protein: 0
        },
        themeColor: 'lemon',
        flavorProfile: 'Spicy, Citrusy, Rejuvenating'
      },
      {
        name: 'Mint Meadow',
        slug: 'mint-meadow',
        description: 'A crisp, cooling garden oasis in a can. Infused with double-distilled garden mint oil, fresh organic cucumber extract, and a squeeze of zesty lime. Extremely refreshing, hydrating, and low-calorie.',
        shortDescription: 'Ultra-refreshing botanical cooler with garden mint and cucumber.',
        price: 4.99,
        discountPrice: 3.99,
        stock: 200,
        sku: 'NEC-485768',
        images: ['/uploads/can_mint.png'],
        category: botId,
        ingredients: ['Carbonated Spring Water', 'Organic Cucumber Extract', 'Spearmint Oil', 'Lime Juice', 'Organic Rosemary Hydrosol', 'Organic Cane Sugar (2g)'],
        nutrition: {
          calories: 10,
          sugar: 2,
          carbs: 2,
          fat: 0,
          protein: 0
        },
        themeColor: 'mint',
        flavorProfile: 'Cool, Hydrating, Crisp'
      },
      {
        name: 'Wild Berry Tonic',
        slug: 'wild-berry-tonic',
        description: 'A vibrantly tart hibiscus tea blend infused with organic strawberry purée, elderberry juice concentrate, and ashwagandha. Supports stress relief and immune defense.',
        shortDescription: 'Vibrant hibiscus berry sparkling tonic with immune-supporting elderberry.',
        price: 5.49,
        discountPrice: 0,
        stock: 110,
        sku: 'NEC-584739',
        images: ['/uploads/can_berry.png'],
        category: tonicId,
        ingredients: ['Carbonated Hibiscus Tea Brew', 'Organic Strawberry Puree', 'Organic Elderberry Juice', 'Ashwagandha Extract', 'Agave Nectar', 'Natural Vanilla Flavour'],
        nutrition: {
          calories: 30,
          sugar: 6,
          carbs: 7,
          fat: 0,
          protein: 0
        },
        themeColor: 'peach',
        flavorProfile: 'Berry, Tart, Vibrant'
      },
      {
        name: 'Zen Tea Sparkler',
        slug: 'zen-tea-sparkler',
        description: 'Ceremonial grade Japanese Uji matcha meets sparkling mineral water and organic bourbon vanilla. Contains natural L-Theanine and clean green tea caffeine for sustained focus without jitters.',
        shortDescription: 'Sparkling ceremonial matcha energy tea with bourbon vanilla.',
        price: 5.49,
        discountPrice: 4.99,
        stock: 75,
        sku: 'NEC-695847',
        images: ['/uploads/can_matcha.png'],
        category: botId,
        ingredients: ['Sparkling Water', 'Organic Ceremonial Grade Matcha', 'Organic Bourbon Vanilla Extract', 'Organic Cane Sugar (3g)', 'L-Theanine'],
        nutrition: {
          calories: 18,
          sugar: 3,
          carbs: 4,
          fat: 0,
          protein: 1
        },
        themeColor: 'mint',
        flavorProfile: 'Earthy, Sweet, Creamy'
      }
    ];

    await Product.insertMany(products);
    console.log('Inserting coupons...');
    await Coupon.insertMany(coupons);

    console.log('\n=== DB Seed Completed Successfully ===');
    console.log('Admin User: admin@nectar.com / adminpassword');
    console.log('User User: user@nectar.com / userpassword');
    console.log('=======================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
