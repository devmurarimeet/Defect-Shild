import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/audit.js';

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await User.hashPassword(password);
  const verificationToken = crypto.randomBytes(24).toString('hex');

  const user = await User.create({
    name,
    email,
    passwordHash,
    emailVerificationToken: verificationToken,
    lastLoginAt: new Date(),
  });

  await logActivity({
    owner: user._id,
    action: 'user_registered',
    entityType: 'auth',
    entityId: user._id,
    summary: `Account created for ${user.email}`,
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    data: {
      token,
      user,
      ...(env.NODE_ENV !== 'production' ? { verificationToken } : {}),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  user.lastLoginAt = new Date();
  await user.save();

  await logActivity({
    owner: user._id,
    action: 'user_logged_in',
    entityType: 'auth',
    entityId: user._id,
    summary: 'Signed in to Defect Shield',
  });

  const token = signToken(user);
  const safeUser = await User.findById(user._id);

  res.json({
    success: true,
    data: {
      token,
      user: safeUser,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await logActivity({
    owner: req.user._id,
    action: 'user_logged_out',
    entityType: 'auth',
    entityId: req.user._id,
    summary: 'Signed out of Defect Shield',
  });

  res.json({
    success: true,
    data: { message: 'Logged out successfully.' },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user },
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ emailVerificationToken: token }).select('+emailVerificationToken');
  if (!user) {
    throw new AppError('Invalid or expired verification token.', 400, 'INVALID_VERIFICATION_TOKEN');
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save();

  res.json({
    success: true,
    data: { message: 'Email verified successfully.', user },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.json({
      success: true,
      data: { message: 'If an account exists for that email, reset instructions have been generated.' },
    });
  }

  const resetToken = crypto.randomBytes(24).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  res.json({
    success: true,
    data: {
      message: 'If an account exists for that email, reset instructions have been generated.',
      ...(env.NODE_ENV !== 'production' ? { resetToken } : {}),
    },
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400, 'INVALID_RESET_TOKEN');
  }

  user.passwordHash = await User.hashPassword(password);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json({
    success: true,
    data: { message: 'Password has been reset successfully. You can now log in.' },
  });
});
