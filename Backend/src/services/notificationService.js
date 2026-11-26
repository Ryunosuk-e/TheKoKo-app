const db = require('../config/db');

class NotificationService {
  /**
   * Sends notification to a single user
   */
  async notifyUser(userId, title, message, type = 'system', link = null) {
    try {
      const res = await db.query(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [userId, title, message, type, link]
      );
      return res.rows[0];
    } catch (err) {
      console.error('Failed to notify user:', err);
      return null;
    }
  }

  /**
   * Broadcasts notification to all students enrolled in a university & course
   */
  async notifyCourseStudents(courseId, title, message, link = null) {
    try {
      const courseRes = await db.query(
        `SELECT university_id, department_id, course_code, course_title FROM courses WHERE id = $1`,
        [courseId]
      );

      if (courseRes.rows.length === 0) return;

      const { university_id, department_id, course_code } = courseRes.rows[0];

      // Find all students in this university and department
      const students = await db.query(
        `SELECT id FROM users WHERE role = 'student' AND university_id = $1 AND department_id = $2`,
        [university_id, department_id]
      );

      for (const student of students.rows) {
        await this.notifyUser(
          student.id,
          title || `New Resource for ${course_code}`,
          message,
          'new_resource',
          link || `/courses/${courseId}`
        );
      }
    } catch (err) {
      console.error('Failed to notify course students:', err);
    }
  }
}

module.exports = new NotificationService();
