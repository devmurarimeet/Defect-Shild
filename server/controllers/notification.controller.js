import Notification from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(25).lean(),
    Notification.countDocuments({ owner: req.user._id, isRead: false }),
  ]);

  res.json({
    success: true,
    data: { notifications, unreadCount },
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found.', 404, 'NOTIFICATION_NOT_FOUND');
  }

  res.json({
    success: true,
    data: notification,
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { owner: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  res.json({
    success: true,
    data: { message: 'All notifications marked as read.' },
  });
});
