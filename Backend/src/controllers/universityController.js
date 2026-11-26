const db = require('../config/db');

/**
 * List all universities with counts of departments and courses
 */
async function getAllUniversities(req, res, next) {
  try {
    const result = await db.query(`
      SELECT u.id, u.name, u.code, u.location, u.website_url, u.logo_url, u.description, u.created_at,
             COUNT(DISTINCT d.id)::int as department_count,
             COUNT(DISTINCT c.id)::int as course_count
      FROM universities u
      LEFT JOIN departments d ON u.id = d.university_id
      LEFT JOIN courses c ON u.id = c.university_id
      GROUP BY u.id
      ORDER BY u.name ASC
    `);

    res.json({
      success: true,
      universities: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get single university with departments and summary
 */
async function getUniversityById(req, res, next) {
  try {
    const { id } = req.params;

    const univRes = await db.query(
      `SELECT * FROM universities WHERE id = $1`,
      [id]
    );

    if (univRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    const deptsRes = await db.query(
      `SELECT d.id, d.name, d.code, COUNT(c.id)::int as course_count
       FROM departments d
       LEFT JOIN courses c ON d.id = c.department_id
       WHERE d.university_id = $1
       GROUP BY d.id
       ORDER BY d.name ASC`,
      [id]
    );

    res.json({
      success: true,
      university: univRes.rows[0],
      departments: deptsRes.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new university (Admin only)
 */
async function createUniversity(req, res, next) {
  try {
    const { name, code, location, website_url, logo_url, description } = req.body;

    if (!name || !code || !location) {
      return res.status(400).json({ success: false, message: 'Please provide university name, code, and location.' });
    }

    const result = await db.query(
      `INSERT INTO universities (name, code, location, website_url, logo_url, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name.trim(), code.toUpperCase().trim(), location.trim(), website_url, logo_url, description]
    );

    res.status(201).json({
      success: true,
      message: 'University created successfully!',
      university: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update university (Admin only)
 */
async function updateUniversity(req, res, next) {
  try {
    const { id } = req.params;
    const { name, code, location, website_url, logo_url, description } = req.body;

    const result = await db.query(
      `UPDATE universities
       SET name = COALESCE($1, name),
           code = COALESCE($2, code),
           location = COALESCE($3, location),
           website_url = COALESCE($4, website_url),
           logo_url = COALESCE($5, logo_url),
           description = COALESCE($6, description)
       WHERE id = $7
       RETURNING *`,
      [name, code ? code.toUpperCase() : undefined, location, website_url, logo_url, description, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'University not found.' });
    }

    res.json({
      success: true,
      message: 'University updated successfully!',
      university: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Add department to university (Admin only)
 */
async function addDepartment(req, res, next) {
  try {
    const { id } = req.params; // universityId
    const { name, code } = req.body;

    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Department name and code are required.' });
    }

    const result = await db.query(
      `INSERT INTO departments (university_id, name, code)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [id, name.trim(), code.toUpperCase().trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Department created successfully!',
      department: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllUniversities,
  getUniversityById,
  createUniversity,
  updateUniversity,
  addDepartment
};
