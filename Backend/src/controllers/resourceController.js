const db = require('../config/db');

/**
 * Universal Search across resources, topics, courses, and universities
 */
async function searchResources(req, res, next) {
  try {
    const { q, type, is_from_lecturer, university_id, limit = 20, offset = 0 } = req.query;
    const userId = req.user ? req.user.id : null;

    let queryText = `
      SELECT r.*,
             t.id as topic_id, t.topic_title,
             c.id as course_id, c.course_code, c.course_title,
             u.id as university_id, u.name as university_name, u.code as university_code,
             lect.full_name as lecturer_name,
             CASE WHEN b.id IS NOT NULL THEN true ELSE false END as is_bookmarked
      FROM resources r
      LEFT JOIN resource_topics rt ON r.id = rt.resource_id
      LEFT JOIN topics t ON rt.topic_id = t.id
      LEFT JOIN courses c ON t.course_id = c.id
      LEFT JOIN universities u ON c.university_id = u.id
      LEFT JOIN users lect ON r.lecturer_id = lect.id
      LEFT JOIN bookmarks b ON r.id = b.resource_id AND b.user_id = $1
      WHERE r.status = 'approved'
    `;
    const params = [userId];

    if (q) {
      params.push(`%${q.trim()}%`);
      const pIdx = params.length;
      queryText += ` AND (
        r.title ILIKE $${pIdx} OR 
        r.description ILIKE $${pIdx} OR 
        t.topic_title ILIKE $${pIdx} OR 
        c.course_code ILIKE $${pIdx} OR 
        c.course_title ILIKE $${pIdx}
      )`;
    }

    if (type) {
      params.push(type);
      queryText += ` AND r.resource_type = $${params.length}`;
    }

    if (is_from_lecturer !== undefined && is_from_lecturer !== '') {
      params.push(is_from_lecturer === 'true');
      queryText += ` AND r.is_from_lecturer = $${params.length}`;
    }

    if (university_id) {
      params.push(university_id);
      queryText += ` AND c.university_id = $${params.length}`;
    }

    queryText += `
      ORDER BY r.is_from_lecturer DESC, r.relevance_score DESC, r.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const result = await db.query(queryText, params);

    res.json({
      success: true,
      count: result.rows.length,
      resources: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get detailed resource view
 */
async function getResourceById(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;

    const result = await db.query(
      `SELECT r.*,
              t.id as topic_id, t.topic_title, t.description as topic_description,
              c.id as course_id, c.course_code, c.course_title,
              u.id as university_id, u.name as university_name, u.code as university_code,
              lect.full_name as lecturer_name, lect.bio as lecturer_bio,
              CASE WHEN b.id IS NOT NULL THEN true ELSE false END as is_bookmarked,
              b.notes as bookmark_notes
       FROM resources r
       LEFT JOIN resource_topics rt ON r.id = rt.resource_id
       LEFT JOIN topics t ON rt.topic_id = t.id
       LEFT JOIN courses c ON t.course_id = c.id
       LEFT JOIN universities u ON c.university_id = u.id
       LEFT JOIN users lect ON r.lecturer_id = lect.id
       LEFT JOIN bookmarks b ON r.id = b.resource_id AND b.user_id = $2
       WHERE r.id = $1`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    const resource = result.rows[0];

    // Related resources under same topic
    const relatedRes = await db.query(
      `SELECT r.id, r.title, r.resource_type, r.source_name, r.is_from_lecturer, r.thumbnail_url
       FROM resources r
       JOIN resource_topics rt ON r.id = rt.resource_id
       WHERE rt.topic_id = $1 AND r.id != $2 AND r.status = 'approved'
       LIMIT 4`,
      [resource.topic_id, id]
    );

    res.json({
      success: true,
      resource,
      relatedResources: relatedRes.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle bookmark for authenticated user
 */
async function toggleBookmark(req, res, next) {
  try {
    const { id } = req.params; // resourceId
    const { notes } = req.body;
    const userId = req.user.id;

    // Check if already bookmarked
    const existing = await db.query(
      `SELECT id FROM bookmarks WHERE user_id = $1 AND resource_id = $2`,
      [userId, id]
    );

    if (existing.rows.length > 0) {
      // Remove bookmark
      await db.query(`DELETE FROM bookmarks WHERE user_id = $1 AND resource_id = $2`, [userId, id]);
      return res.json({
        success: true,
        bookmarked: false,
        message: 'Resource removed from bookmarks.'
      });
    } else {
      // Add bookmark
      await db.query(
        `INSERT INTO bookmarks (user_id, resource_id, notes)
         VALUES ($1, $2, $3)`,
        [userId, id, notes || null]
      );
      return res.json({
        success: true,
        bookmarked: true,
        message: 'Resource saved to bookmarks!'
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Get user's saved bookmarks
 */
async function getUserBookmarks(req, res, next) {
  try {
    const userId = req.user.id;

    const result = await db.query(
      `SELECT b.id as bookmark_id, b.notes as bookmark_notes, b.created_at as bookmarked_at,
              r.id as resource_id, r.title, r.description, r.resource_url, r.resource_type,
              r.source_name, r.is_from_lecturer, r.thumbnail_url, r.metadata,
              t.id as topic_id, t.topic_title,
              c.id as course_id, c.course_code, c.course_title,
              u.name as university_name
       FROM bookmarks b
       JOIN resources r ON b.resource_id = r.id
       LEFT JOIN resource_topics rt ON r.id = rt.resource_id
       LEFT JOIN topics t ON rt.topic_id = t.id
       LEFT JOIN courses c ON t.course_id = c.id
       LEFT JOIN universities u ON c.university_id = u.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      count: result.rows.length,
      bookmarks: result.rows
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  searchResources,
  getResourceById,
  toggleBookmark,
  getUserBookmarks
};
