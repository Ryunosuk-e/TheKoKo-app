const db = require('../config/db');

/**
 * Get topic by ID with its parent course, module, and all approved learning resources
 */
async function getTopicById(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;

    // 1. Fetch topic details
    const topicRes = await db.query(
      `SELECT t.*, 
              c.id as course_id, c.course_code, c.course_title, c.level, c.semester,
              u.id as university_id, u.name as university_name, u.code as university_code,
              lm.module_title, lm.order_index as module_order
       FROM topics t
       JOIN courses c ON t.course_id = c.id
       JOIN universities u ON c.university_id = u.id
       LEFT JOIN learning_modules lm ON t.module_id = lm.id
       WHERE t.id = $1`,
      [id]
    );

    if (topicRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Topic not found.' });
    }

    const topic = topicRes.rows[0];

    // 2. Fetch approved resources for this topic
    const resourcesRes = await db.query(
      `SELECT r.*,
              lect.full_name as lecturer_name,
              lect.bio as lecturer_bio,
              dept.name as lecturer_dept_name,
              univ.name as lecturer_univ_name,
              CASE WHEN b.id IS NOT NULL THEN true ELSE false END as is_bookmarked
       FROM resources r
       JOIN resource_topics rt ON r.id = rt.resource_id
       LEFT JOIN users lect ON r.lecturer_id = lect.id
       LEFT JOIN departments dept ON lect.department_id = dept.id
       LEFT JOIN universities univ ON lect.university_id = univ.id
       LEFT JOIN bookmarks b ON r.id = b.resource_id AND b.user_id = $2
       WHERE rt.topic_id = $1 AND r.status = 'approved'
       ORDER BY r.is_from_lecturer DESC, r.relevance_score DESC, r.created_at DESC`,
      [id, userId]
    );

    // 3. Check for assessment / self-check quiz
    const quizRes = await db.query(
      `SELECT ta.id, ta.title, ta.description,
              COUNT(aq.id)::int as question_count
       FROM topic_assessments ta
       LEFT JOIN assessment_questions aq ON ta.id = aq.assessment_id
       WHERE ta.topic_id = $1
       GROUP BY ta.id`,
      [id]
    );

    res.json({
      success: true,
      topic,
      resources: resourcesRes.rows,
      assessment: quizRes.rows[0] || null
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Add a new topic to a course (Admin only)
 */
async function createTopic(req, res, next) {
  try {
    const { course_id, module_id, topic_title, description, position, learning_objectives } = req.body;

    if (!course_id || !topic_title) {
      return res.status(400).json({ success: false, message: 'Course ID and Topic Title are required.' });
    }

    const result = await db.query(
      `INSERT INTO topics (course_id, module_id, topic_title, description, position, learning_objectives)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [course_id, module_id || null, topic_title.trim(), description, position || 1, learning_objectives]
    );

    res.status(201).json({
      success: true,
      message: 'Topic created successfully!',
      topic: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update topic (Admin only)
 */
async function updateTopic(req, res, next) {
  try {
    const { id } = req.params;
    const { topic_title, description, position, learning_objectives, module_id } = req.body;

    const result = await db.query(
      `UPDATE topics
       SET topic_title = COALESCE($1, topic_title),
           description = COALESCE($2, description),
           position = COALESCE($3, position),
           learning_objectives = COALESCE($4, learning_objectives),
           module_id = COALESCE($5, module_id)
       WHERE id = $6
       RETURNING *`,
      [topic_title, description, position, learning_objectives, module_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Topic not found.' });
    }

    res.json({
      success: true,
      message: 'Topic updated successfully!',
      topic: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTopicById,
  createTopic,
  updateTopic
};
