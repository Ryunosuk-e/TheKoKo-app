const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'unilearn_academic_discovery_super_secret_jwt_key_2026_unilag_ui_oau';

/**
 * Verifies JWT token and attaches user information to req.user
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const userResult = await db.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.university_id, u.department_id, u.level, u.matric_or_staff_no,
              univ.name as university_name, univ.code as university_code,
              dept.name as department_name, dept.code as department_code
       FROM users u
       LEFT JOIN universities univ ON u.university_id = univ.id
       LEFT JOIN departments dept ON u.department_id = dept.id
       WHERE u.id = $1`,
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'User account not found or deactivated.' });
    }

    req.user = userResult.rows[0];
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
  }
}

/**
 * Optional authentication - attaches user if token is present, does not fail if not
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const userResult = await db.query(
        `SELECT u.id, u.full_name, u.email, u.role, u.university_id, u.department_id, u.level
         FROM users u WHERE u.id = $1`,
        [decoded.userId]
      );
      if (userResult.rows.length > 0) {
        req.user = userResult.rows[0];
      }
    }
  } catch (err) {
    // Ignore optional auth errors
  }
  next();
}

/**
 * Role-based authorization middleware
 * @param {Array<string>} roles - Allowed roles e.g. ['admin'], ['lecturer', 'admin']
 */
function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. This action requires one of the following roles: ${roles.join(', ')}.`
      });
    }
    next();
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  requireRole
};
