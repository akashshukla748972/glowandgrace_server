"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = exports.login = exports.verifyOtp = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const generateToken = (id, role, email) => {
    return jsonwebtoken_1.default.sign({ id, role, email }, process.env.JWT_SECRET || "fallback_jwt_secret", { expiresIn: "30d" });
};
const register = async (req, res) => {
    try {
        const { name, email, password, phone, referralCode } = req.body;
        const userExists = await User_1.User.findOne({ email });
        if (userExists) {
            res.status(400).json({ success: false, message: "User already exists" });
            return;
        }
        // Generate unique referral code for the new user
        const generatedReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        let referredByUser = null;
        if (referralCode) {
            referredByUser = await User_1.User.findOne({ referralCode: referralCode.toUpperCase() });
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
        const user = await User_1.User.create({
            name,
            email,
            password,
            phone,
            otp,
            otpExpires,
            referralCode: generatedReferralCode,
            referredBy: referredByUser ? referredByUser._id : null,
            isVerified: false, // OTP verify needed
        });
        if (referredByUser) {
            // Award loyalty points to the referrer
            referredByUser.loyaltyPoints += 100;
            await referredByUser.save();
        }
        console.log(`[MOCK OTP SERVICE] Verification OTP for ${email}: ${otp}`);
        res.status(201).json({
            success: true,
            message: "Registration successful! Please verify OTP.",
            email: user.email,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.register = register;
const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User_1.User.findOne({ email });
        if (!user) {
            res.status(400).json({ success: false, message: "User not found" });
            return;
        }
        if (user.isVerified) {
            res.status(400).json({ success: false, message: "Email is already verified" });
            return;
        }
        if (user.otp !== otp || !user.otpExpires || user.otpExpires < new Date()) {
            res.status(400).json({ success: false, message: "Invalid or expired OTP" });
            return;
        }
        user.isVerified = true;
        user.otp = null;
        user.otpExpires = null;
        await user.save();
        const token = generateToken(user._id.toString(), user.role, user.email);
        res.status(200).json({
            success: true,
            message: "OTP verified successfully!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                loyaltyPoints: user.loyaltyPoints,
                referralCode: user.referralCode,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.verifyOtp = verifyOtp;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User_1.User.findOne({ email });
        if (!user) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
            return;
        }
        if (!user.isVerified) {
            res.status(403).json({ success: false, message: "Please verify your email OTP first" });
            return;
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
            return;
        }
        const token = generateToken(user._id.toString(), user.role, user.email);
        res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                loyaltyPoints: user.loyaltyPoints,
                referralCode: user.referralCode,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.login = login;
const getProfile = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: "Not authorized" });
            return;
        }
        const user = await User_1.User.findById(req.user.id).select("-password");
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        res.status(200).json({ success: true, user });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getProfile = getProfile;
