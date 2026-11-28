import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';

/**
 * Record an operational audit event without blocking the primary request if logging fails.
 */
export async function logActivity({ owner, action, entityType, entityId = null, summary, metadata = {} }) {
  try {
    await ActivityLog.create({
      owner,
      action,
      entityType,
      entityId,
      summary,
      metadata,
    });
  } catch (err) {
    console.error('[Audit] Failed to write ActivityLog:', err.message);
  }
}

/**
 * Create a user notification.
 */
export async function createNotification({ owner, title, message, level = 'info', link = '' }) {
  try {
    await Notification.create({
      owner,
      title,
      message,
      level,
      link,
    });
  } catch (err) {
    console.error('[Notification] Failed to create Notification:', err.message);
  }
}
