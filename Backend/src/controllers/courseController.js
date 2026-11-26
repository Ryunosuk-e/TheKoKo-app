const db = require('../config/db');

/**
 * List courses with flexible filtering (university, department, level, semester, search)
 */
async function getCourses(req, res, next) {
  try {
    const { university_id, department_id, level, semester, search } = req.query;

    let queryText = `
      SELECT c.id, c.course_code, c.course_title, c.credit_units, c.semester, c.level, c.description, c.created_at,
             u.id as university_id, u.name as university_name, u.code as university_code,
             d.id as department_id, d.name as department_name, d.code as department_code,
             COUNT(DISTINCT t.id)::int as topic_count,
             COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'approved')::int as approved_resource_count
      FROM courses c
      JOIN universities u ON c.university_id = u.id
      JOIN departments d ON c.department_id = d.id
      LEFT JOIN topics t ON c.id = t.course_id
      LEFT JOIN resource_topics rt ON t.id = rt.topic_id
      LEFT JOIN resources r ON rt.resource_id = r.id
      WHERE 1=1
    `;
    const params = [];

    if (university_id) {
      params.push(university_id);
      queryText += ` AND c.university_id = $${params.length}`;
    }

    if (department_id) {
      params.push(department_id);
      queryText += ` AND c.department_id = $${params.length}`;
    }

    if (level) {
      params.push(level);
      queryText += ` AND c.level = $${params.length}`;
    }

    if (semester) {
      params.push(semester);
      queryText += ` AND c.semester = $${params.length}`;
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      queryText += ` AND (c.course_code ILIKE $${params.length} OR c.course_title ILIKE $${params.length} OR c.description ILIKE $${params.length})`;
    }

    queryText += `
      GROUP BY c.id, u.id, d.id
      ORDER BY c.course_code ASC
    `;

    const result = await db.query(queryText, params);

    res.json({
      success: true,
      count: result.rows.length,
      courses: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get detailed course structure: outline, learning modules, topics, and resource statistics
 */
async function getCourseById(req, res, next) {
  try {
    const { id } = req.params;

    // 1. Fetch course info
    const courseRes = await db.query(
      `SELECT c.*, 
              u.name as university_name, u.code as university_code, u.location as university_location,
              d.name as department_name, d.code as department_code
       FROM courses c
       JOIN universities u ON c.university_id = u.id
       JOIN departments d ON c.department_id = d.id
       WHERE c.id = $1`,
      [id]
    );

    if (courseRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    const course = courseRes.rows[0];

    // 2. Fetch course outline
    const outlineRes = await db.query(
      `SELECT co.*, u.full_name as uploaded_by_name
       FROM course_outlines co
       LEFT JOIN users u ON co.uploaded_by = u.id
       WHERE co.course_id = $1
       ORDER BY co.created_at DESC LIMIT 1`,
      [id]
    );

    // 3. Fetch modules
    const modulesRes = await db.query(
      `SELECT * FROM learning_modules WHERE course_id = $1 ORDER BY order_index ASC`,
      [id]
    );

    // 4. Fetch topics with resource counts
    const topicsRes = await db.query(
      `SELECT t.*,
              COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'approved')::int as approved_resource_count,
              COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'approved' AND r.is_from_lecturer = true)::int as lecturer_resource_count,
              COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'pending')::int as pending_resource_count
       FROM topics t
       LEFT JOIN resource_topics rt ON t.id = rt.topic_id
       LEFT JOIN resources r ON rt.resource_id = r.id
       WHERE t.course_id = $1
       GROUP BY t.id
       ORDER BY t.position ASC`,
      [id]
    );

    // Group topics by module
    const moduleMap = {};
    const unassignedTopics = [];

    modulesRes.rows.forEach(m => {
      moduleMap[m.id] = { ...m, topics: [] };
    });

    topicsRes.rows.forEach(t => {
      if (t.module_id && moduleMap[t.module_id]) {
        moduleMap[t.module_id].topics.push(t);
      } else {
        unassignedTopics.push(t);
      }
    });

    res.json({
      success: true,
      course,
      outline: outlineRes.rows[0] || null,
      modules: Object.values(moduleMap),
      unassignedTopics,
      totalTopics: topicsRes.rows.length
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create course (Admin only)
 */
async function createCourse(req, res, next) {
  try {
    const { university_id, department_id, course_code, course_title, credit_units, semester, level, description } = req.body;

    if (!university_id || !department_id || !course_code || !course_title || !semester || !level) {
      return res.status(400).json({
        success: false,
        message: 'Please provide university, department, course code, title, semester, and level.'
      });
    }

    const result = await db.query(
      `INSERT INTO courses (university_id, department_id, course_code, course_title, credit_units, semester, level, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [university_id, department_id, course_code.toUpperCase().trim(), course_title.trim(), credit_units || 3, semester, level, description]
    );

    res.status(201).json({
      success: true,
      message: 'Course created successfully!',
      course: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Upload/Update Course Outline (Admin only)
 */
async function updateCourseOutline(req, res, next) {
  try {
    const { id } = req.params; // course_id
    const { source_url, version = '1.0', summary } = req.body;

    const result = await db.query(
      `INSERT INTO course_outlines (course_id, source_url, version, summary, uploaded_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, source_url, version, summary, req.user.id]
    );

    res.status(201).json({
      success: true,
      message: 'Course outline uploaded/updated successfully!',
      outline: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Add learning module to a course (Admin only)
 */
async function addModule(req, res, next) {
  try {
    const { id } = req.params; // course_id
    const { module_title, description, order_index } = req.body;

    if (!module_title) {
      return res.status(400).json({ success: false, message: 'Module title is required.' });
    }

    const result = await db.query(
      `INSERT INTO learning_modules (course_id, module_title, description, order_index)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, module_title.trim(), description, order_index || 1]
    );

    res.status(201).json({
      success: true,
      message: 'Learning module created successfully!',
      module: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourseOutline,
  addModule
};
