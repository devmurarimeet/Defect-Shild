import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/audit.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.preferences) {
    for (const [k, v] of Object.entries(req.body.preferences)) {
      updates[`preferences.${k}`] = v;
    }
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  await logActivity({
    owner: req.user._id,
    action: 'profile_updated',
    entityType: 'auth',
    entityId: req.user._id,
    summary: 'Updated profile or application preferences',
  });

  res.json({
    success: true,
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400, 'INVALID_CURRENT_PASSWORD');
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  await logActivity({
    owner: req.user._id,
    action: 'password_changed',
    entityType: 'auth',
    entityId: req.user._id,
    summary: 'Changed account password',
  });

  res.json({
    success: true,
    data: { message: 'Password updated successfully.' },
  });
});
