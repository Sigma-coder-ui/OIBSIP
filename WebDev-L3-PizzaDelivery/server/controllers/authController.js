const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// ---------- helpers ----------
const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const isStrongPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && /\d/.test(p);

// ---------- REGISTER ----------
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include a number',
      });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = new User({ name, email, password });

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.verifyToken = hashToken(rawToken);
    user.verifyTokenExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    await user.save();

    const link = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Verify your email - Pizza App',
        html: `<h3>Welcome, ${user.name}!</h3>
               <p>Click the link below to verify your email (valid for 24 hours):</p>
               <a href="${link}">${link}</a>`,
      });
    } catch (mailErr) {
      await User.findByIdAndDelete(user._id);
      return res
        .status(500)
        .json({ message: 'Could not send verification email. Try again.' });
    }

    res.status(201).json({
      message: 'Registered successfully. Please check your email to verify.',
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------- VERIFY EMAIL ----------
exports.verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({
      verifyToken: hashToken(req.params.token),
      verifyTokenExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: 'Verification link is invalid or expired' });
    }

    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpire = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------- LOGIN ----------
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password'
    );

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isVerified) {
      return res
        .status(403)
        .json({ message: 'Please verify your email before logging in' });
    }

    res.json({
      token: signToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------- FORGOT PASSWORD ----------
exports.forgotPassword = async (req, res) => {
  const genericMsg =
    'If this email is registered, a reset link has been sent.';

  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.json({ message: genericMsg });

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = hashToken(rawToken);
    user.resetTokenExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    const link = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your password - Pizza App',
        html: `<p>Click the link below to reset your password (valid for 15 minutes):</p>
               <a href="${link}">${link}</a>
               <p>If you did not request this, ignore this email.</p>`,
      });
    } catch (mailErr) {
      user.resetToken = undefined;
      user.resetTokenExpire = undefined;
      await user.save();
      return res
        .status(500)
        .json({ message: 'Could not send reset email. Try again.' });
    }

    res.json({ message: genericMsg });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------- RESET PASSWORD ----------
exports.resetPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include a number',
      });
    }

    const user = await User.findOne({
      resetToken: hashToken(req.params.token),
      resetTokenExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: 'Reset link is invalid or expired' });
    }

    user.password = password;
    user.resetToken = undefined;
    user.resetTokenExpire = undefined;
    await user.save();

    res.json({ message: 'Password reset successful. Please log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ---------- GET CURRENT USER ----------
exports.getMe = async (req, res) => {
  const { _id, name, email, role } = req.user;
  res.json({ user: { id: _id, name, email, role } });
};