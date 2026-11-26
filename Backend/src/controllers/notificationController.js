const db = require('../config/db');

/**
 * Get all notifications for authenticated user
 */
async function getNotifications(req, res, next) {
  try {
    const userId = req.user.id;

    const result = await db.query(
      `SELECT * FROM notifications 
       WHERE user_id = $1 
       ORDER BY read_status ASC, created_at DESC 
       LIMIT 50`,
      [userId]
    );

    const unreadCount = await db.query(
      `SELECT COUNT(*)::int as count FROM notifications WHERE user_id = $1 AND read_status = false`,
      [userId]
    );

    res.json({
      success: true,
      unreadCount: unreadCount.rows[0].count,
      notifications: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Mark single notification as read
 */
async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await db.query(
      `UPDATE notifications SET read_status = true WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
}

/**
 * Mark all notifications as read
 */
async function markAllAsRead(req, res, next) {
  try {
    const userId = req.user.id;

    await db.query(
      `UPDATE notifications SET read_status = true WHERE user_id = $1`,
      [userId]
    );

    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
