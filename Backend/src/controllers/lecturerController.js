const db = require('../config/db');
const { uploadToCloudinaryOrLocal } = require('../middleware/upload');

/**
 * Submit learning resource by lecturer
 */
async function submitResource(req, res, next) {
  try {
    const { title, description, course_id, topic_id, resource_url, resource_type = 'document', notes } = req.body;
    const lecturerId = req.user.id;

    if (!title || !topic_id) {
      return res.status(400).json({ success: false, message: 'Please provide resource title and target topic.' });
    }

    let finalUrl = resource_url;
    let metadata = {};

    // If file was uploaded
    if (req.file) {
      const uploadResult = await uploadToCloudinaryOrLocal(req.file.path, req.file.originalname);
      finalUrl = uploadResult.url;
      metadata = {
        originalFilename: req.file.originalname,
        fileSize: uploadResult.bytes,
        format: uploadResult.format,
        storageProvider: uploadResult.publicId ? 'cloudinary' : 'local'
      };
    }

    if (!finalUrl) {
      return res.status(400).json({ success: false, message: 'Please provide either a resource link or upload a file.' });
    }

    // Insert into resources with pending status & is_from_lecturer flag
    const sourceName = `${req.user.full_name} (${req.user.university_name || 'University Faculty'})`;

    const resourceRes = await db.query(
      `INSERT INTO resources 
        (title, description, resource_url, resource_type, source_name, source_type, status, relevance_score, is_from_lecturer, lecturer_id, thumbnail_url, metadata)
       VALUES ($1, $2, $3, $4, $5, 'lecturer_upload', 'pending', 98.00, true, $6, $7, $8)
       RETURNING *`,
      [
        title.trim(),
        description || 'Lecturer-provided academic learning material.',
        finalUrl,
        resource_type,
        sourceName,
        lecturerId,
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
        JSON.stringify(metadata)
      ]
    );

    const resource = resourceRes.rows[0];

    // Link resource to topic
    await db.query(
      `INSERT INTO resource_topics (resource_id, topic_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [resource.id, topic_id]
    );

    // Record submission audit
    await db.query(
      `INSERT INTO resource_submissions (resource_id, submitted_by, review_status, notes)
       VALUES ($1, $2, 'pending', $3)`,
      [resource.id, lecturerId, notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'Resource submitted successfully! It is now in the administrative review queue.',
      resource
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all resources submitted by the logged-in lecturer
 */
async function getLecturerSubmissions(req, res, next) {
  try {
    const lecturerId = req.user.id;

    const result = await db.query(
      `SELECT r.*,
              t.id as topic_id, t.topic_title,
              c.id as course_id, c.course_code, c.course_title,
              rs.submission_date, rs.notes as submission_notes,
              ra.review_comment, ra.review_date
       FROM resources r
       JOIN resource_submissions rs ON r.id = rs.resource_id
       LEFT JOIN resource_topics rt ON r.id = rt.resource_id
       LEFT JOIN topics t ON rt.topic_id = t.id
       LEFT JOIN courses c ON t.course_id = c.id
       LEFT JOIN resource_approvals ra ON r.id = ra.resource_id
       WHERE rs.submitted_by = $1
       ORDER BY rs.submission_date DESC`,
      [lecturerId]
    );

    res.json({
      success: true,
      count: result.rows.length,
      submissions: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Lecturer dashboard stats
 */
async function getLecturerStats(req, res, next) {
  try {
    const lecturerId = req.user.id;

    const statsRes = await db.query(
      `SELECT 
         COUNT(r.id)::int as total_submitted,
         COUNT(r.id) FILTER (WHERE r.status = 'approved')::int as total_approved,
         COUNT(r.id) FILTER (WHERE r.status = 'pending')::int as total_pending,
         COUNT(r.id) FILTER (WHERE r.status = 'rejected')::int as total_rejected
       FROM resources r
       WHERE r.lecturer_id = $1`,
      [lecturerId]
    );

    res.json({
      success: true,
      stats: statsRes.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  submitResource,
  getLecturerSubmissions,
  getLecturerStats
};
