const db = require('../config/db');
const notificationService = require('../services/notificationService');

/**
 * Admin dashboard overview stats
 */
async function getAdminOverview(req, res, next) {
  try {
    const statsRes = await db.query(`
      SELECT 
        (SELECT COUNT(*)::int FROM universities) as total_universities,
        (SELECT COUNT(*)::int FROM courses) as total_courses,
        (SELECT COUNT(*)::int FROM topics) as total_topics,
        (SELECT COUNT(*)::int FROM resources WHERE status = 'approved') as total_approved_resources,
        (SELECT COUNT(*)::int FROM resources WHERE status = 'pending') as pending_reviews_count,
        (SELECT COUNT(*)::int FROM resources WHERE is_from_lecturer = true AND status = 'approved') as lecturer_resources_count,
        (SELECT COUNT(*)::int FROM users WHERE role = 'student') as total_students,
        (SELECT COUNT(*)::int FROM users WHERE role = 'lecturer') as total_lecturers
    `);

    // Recent pending reviews
    const recentPendingRes = await db.query(`
      SELECT r.*,
             t.topic_title, c.course_code, c.course_title, u.name as university_name,
             lect.full_name as lecturer_name
      FROM resources r
      LEFT JOIN resource_topics rt ON r.id = rt.resource_id
      LEFT JOIN topics t ON rt.topic_id = t.id
      LEFT JOIN courses c ON t.course_id = c.id
      LEFT JOIN universities u ON c.university_id = u.id
      LEFT JOIN users lect ON r.lecturer_id = lect.id
      WHERE r.status = 'pending'
      ORDER BY r.created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      stats: statsRes.rows[0],
      recentPending: recentPendingRes.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get review queue with filtering (by source_type, search, pagination)
 */
async function getReviewQueue(req, res, next) {
  try {
    const { source_type, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let queryText = `
      SELECT r.*,
             t.id as topic_id, t.topic_title,
             c.id as course_id, c.course_code, c.course_title,
             u.id as university_id, u.name as university_name, u.code as university_code,
             lect.full_name as lecturer_name, lect.email as lecturer_email,
             rs.notes as lecturer_notes
      FROM resources r
      LEFT JOIN resource_topics rt ON r.id = rt.resource_id
      LEFT JOIN topics t ON rt.topic_id = t.id
      LEFT JOIN courses c ON t.course_id = c.id
      LEFT JOIN universities u ON c.university_id = u.id
      LEFT JOIN users lect ON r.lecturer_id = lect.id
      LEFT JOIN resource_submissions rs ON r.id = rs.resource_id
      WHERE r.status = 'pending'
    `;
    const params = [];

    if (source_type) {
      params.push(source_type);
      queryText += ` AND r.source_type = $${params.length}`;
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      const pIdx = params.length;
      queryText += ` AND (r.title ILIKE $${pIdx} OR t.topic_title ILIKE $${pIdx} OR c.course_code ILIKE $${pIdx})`;
    }

    queryText += `
      ORDER BY r.is_from_lecturer DESC, r.relevance_score DESC, r.created_at ASC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const result = await db.query(queryText, params);

    const countRes = await db.query(`SELECT COUNT(*)::int as total FROM resources WHERE status = 'pending'`);

    res.json({
      success: true,
      totalPending: countRes.rows[0].total,
      resources: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Approve a resource
 */
async function approveResource(req, res, next) {
  try {
    const { id } = req.params;
    const { review_comment = 'Approved for publication.' } = req.body;
    const adminId = req.user.id;

    // 1. Update resource status
    const updateRes = await db.query(
      `UPDATE resources
       SET status = 'approved', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (updateRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    const resource = updateRes.rows[0];

    // 2. Log approval
    await db.query(
      `INSERT INTO resource_approvals (resource_id, admin_id, decision, review_comment)
       VALUES ($1, $2, 'approved', $3)`,
      [id, adminId, review_comment]
    );

    // 3. Update submission if lecturer upload
    if (resource.is_from_lecturer && resource.lecturer_id) {
      await db.query(
        `UPDATE resource_submissions SET review_status = 'approved' WHERE resource_id = $1`,
        [id]
      );

      // Notify lecturer
      await notificationService.notifyUser(
        resource.lecturer_id,
        'Resource Submission Approved! 🎉',
        `Your submitted material "${resource.title}" has been approved and published to students with the "From Lecturer" badge.`,
        'submission_approved',
        `/resources/${id}`
      );
    }

    // 4. Notify students under this course
    const courseRes = await db.query(
      `SELECT c.id as course_id, c.course_code, c.course_title, t.topic_title
       FROM resource_topics rt
       JOIN topics t ON rt.topic_id = t.id
       JOIN courses c ON t.course_id = c.id
       WHERE rt.resource_id = $1 LIMIT 1`,
      [id]
    );

    if (courseRes.rows.length > 0) {
      const { course_id, course_code, topic_title } = courseRes.rows[0];
      const notifyTitle = resource.is_from_lecturer
        ? `New Lecturer Note for ${course_code}`
        : `New Learning Resource for ${course_code}`;
      const notifyMsg = `A new resource has been added for "${topic_title}": ${resource.title}`;

      await notificationService.notifyCourseStudents(course_id, notifyTitle, notifyMsg, `/courses/${course_id}`);
    }

    res.json({
      success: true,
      message: 'Resource successfully approved and published!',
      resource
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Reject a resource
 */
async function rejectResource(req, res, next) {
  try {
    const { id } = req.params;
    const { review_comment = 'Does not meet academic requirements or curriculum alignment.' } = req.body;
    const adminId = req.user.id;

    const updateRes = await db.query(
      `UPDATE resources
       SET status = 'rejected', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (updateRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    const resource = updateRes.rows[0];

    // Log approval rejection
    await db.query(
      `INSERT INTO resource_approvals (resource_id, admin_id, decision, review_comment)
       VALUES ($1, $2, 'rejected', $3)`,
      [id, adminId, review_comment]
    );

    // Update submission record
    if (resource.is_from_lecturer && resource.lecturer_id) {
      await db.query(
        `UPDATE resource_submissions SET review_status = 'rejected' WHERE resource_id = $1`,
        [id]
      );

      // Notify lecturer with review comment
      await notificationService.notifyUser(
        resource.lecturer_id,
        'Resource Submission Update',
        `Your submitted material "${resource.title}" was not approved. Feedback: ${review_comment}`,
        'submission_rejected',
        `/lecturer/dashboard`
      );
    }

    res.json({
      success: true,
      message: 'Resource marked as rejected.',
      resource
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Edit and approve in a single action
 */
async function editAndApprove(req, res, next) {
  try {
    const { id } = req.params;
    const { title, description, resource_type, source_name, topic_id, review_comment } = req.body;
    const adminId = req.user.id;

    // Update details
    const updateRes = await db.query(
      `UPDATE resources
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           resource_type = COALESCE($3, resource_type),
           source_name = COALESCE($4, source_name),
           status = 'approved',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [title, description, resource_type, source_name, id]
    );

    if (updateRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    const resource = updateRes.rows[0];

    // Update topic link if provided
    if (topic_id) {
      await db.query(`DELETE FROM resource_topics WHERE resource_id = $1`, [id]);
      await db.query(`INSERT INTO resource_topics (resource_id, topic_id) VALUES ($1, $2)`, [id, topic_id]);
    }

    // Log approval
    await db.query(
      `INSERT INTO resource_approvals (resource_id, admin_id, decision, review_comment)
       VALUES ($1, $2, 'approved', $3)`,
      [id, adminId, review_comment || 'Edited and approved by administrator.']
    );

    res.json({
      success: true,
      message: 'Resource edited and approved successfully!',
      resource
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminOverview,
  getReviewQueue,
  approveResource,
  rejectResource,
  editAndApprove
};
