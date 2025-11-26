
const mongoose = require('mongoose');

const sessionConfigSchema = new mongoose.Schema({
    botname: String,
    owner: String,
    telegram: String,
    linkgroup: String,
    jedaPushkontak: Number,
    jedaJpm: Number,
}, { _id: false });

const sessionSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true },
    phoneNumber: String,
    status: { type: String, enum: ['connected', 'connecting', 'disconnected'], default: 'disconnected' },
    customCode: String,
    config: sessionConfigSchema,
}, { _id: false });

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isPremium: { type: Boolean, default: false },
    maxSessions: { type: Number, default: 2 },
    sessions: [sessionSchema],
    profilePic: { type: String, default: 'https://randomuser.me/api/portraits/men/3.jpg' },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: null },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;
