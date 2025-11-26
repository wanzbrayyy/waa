
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = 'mongodb+srv://maverickuniverse405:1m8MIgmKfK2QwBNe@cluster0.il8d4jx.mongodb.net/digi?appName=Cluster0'; // Harap gunakan variabel lingkungan dalam produksi

// Middleware
app.use(cors({
    origin: 'http://localhost:4200', // Ganti dengan URL frontend Anda
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session setup
app.use(session({
    secret: 'fiona-secret-key-super-secure', // Ganti dengan rahasia yang kuat dari variabel lingkungan
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Setel ke true jika menggunakan HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 1 hari
    }
}));


// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);


// --- Placeholder untuk Logika WhatsApp Bot ---
// Logika Baileys yang Anda berikan akan diintegrasikan di sini.
// Untuk saat ini, kita fokus pada API otentikasi.


// Database Connection and Server Start
const startServer = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ MongoDB Connected');
        app.listen(PORT, () => {
            console.log(`🚀 Backend server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('❌ Could not connect to MongoDB:', err.message);
        process.exit(1);
    }
};

startServer();
