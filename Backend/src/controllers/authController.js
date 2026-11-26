const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'unilearn_academic_discovery_super_secret_jwt_key_2026_unilag_ui_oau';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Register a new user (Student or Lecturer)
 */
async function register(req, res, next) {
  try {
    const { full_name, email, password, role = 'student', university_id, department_id, matric_or_staff_no, level, bio } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide full name, email, and password.' });
    }

    // Role check: prevent arbitrary admin registration without secret or check
    const allowedRole = ['student', 'lecturer'].includes(role) ? role : 'student';

    // Check existing email
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const result = await db.query(
      `INSERT INTO users (full_name, email, password_hash, role, university_id, department_id, matric_or_staff_no, level, bio)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, full_name, email, role, university_id, department_id, matric_or_staff_no, level, created_at`,
      [
        full_name.trim(),
        email.toLowerCase().trim(),
        password_hash,
        allowedRole,
        university_id ? parseInt(university_id, 10) : null,
        department_id ? parseInt(department_id, 10) : null,
        matric_or_staff_no ? matric_or_staff_no.trim() : null,
        level || null,
        bio || null
      ]
    );

    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });

    // Send welcome notification
    await db.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES ($1, 'Welcome to UniLearn!', 'Welcome to UniLearn! Explore courses, approved lecture notes, and internet learning resources.', 'system', '/dashboard')`,
      [user.id]
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
}

/**
 * User Login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const result = await db.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role, u.university_id, u.department_id, u.level, u.matric_or_staff_no, u.bio,
              univ.name as university_name, univ.code as university_code,
              dept.name as department_name, dept.code as department_code
       FROM users u
       LEFT JOIN universities univ ON u.university_id = univ.id
       LEFT JOIN departments dept ON u.department_id = dept.id
       WHERE u.email = $1`,
      [email.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    delete user.password_hash;

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get current authenticated user profile
 */
async function getMe(req, res, next) {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update user profile
 */
async function updateProfile(req, res, next) {
  try {
    const { full_name, university_id, department_id, level, bio, matric_or_staff_no } = req.body;

    const result = await db.query(
      `UPDATE users 
       SET full_name = COALESCE($1, full_name),
           university_id = COALESCE($2, university_id),
           department_id = COALESCE($3, department_id),
           level = COALESCE($4, level),
           bio = COALESCE($5, bio),
           matric_or_staff_no = COALESCE($6, matric_or_staff_no)
       WHERE id = $7
       RETURNING id, full_name, email, role, university_id, department_id, level, matric_or_staff_no, bio`,
      [full_name, university_id, department_id, level, bio, matric_or_staff_no, req.user.id]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile
};
