const discoveryService = require('../services/discoveryService');
const db = require('../config/db');

/**
 * Run live intelligent resource discovery for a specific topic
 */
async function discoverForTopic(req, res, next) {
  try {
    const { topicId } = req.params;

    const result = await discoveryService.discoverForTopic(topicId);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Queue discovered candidate resources into the database for Admin Review
 */
async function queueDiscoveredForTopic(req, res, next) {
  try {
    const { topicId } = req.params;
    const { candidates } = req.body;

    if (!candidates || !Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).json({ success: false, message: 'No candidate resources provided to queue.' });
    }

    const result = await discoveryService.queueCandidatesForReview(topicId, candidates);

    res.status(201).json({
      success: true,
      message: `${result.queuedCount} discovered resources queued for administrative review!`,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Batch discover resources for all topics under a course
 */
async function batchDiscoverForCourse(req, res, next) {
  try {
    const { courseId } = req.params;

    const topicsRes = await db.query(
      `SELECT id, topic_title FROM topics WHERE course_id = $1 ORDER BY position ASC`,
      [courseId]
    );

    if (topicsRes.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Course has no topics defined yet.' });
    }

    const summary = [];
    for (const t of topicsRes.rows) {
      try {
        const discovered = await discoveryService.discoverForTopic(t.id);
        const queued = await discoveryService.queueCandidatesForReview(t.id, discovered.candidates);
        summary.push({
          topicId: t.id,
          topicTitle: t.topic_title,
          found: discovered.totalDiscovered,
          queued: queued.queuedCount
        });
      } catch (err) {
        summary.push({
          topicId: t.id,
          topicTitle: t.topic_title,
          error: err.message
        });
      }
    }

    res.json({
      success: true,
      message: `Batch discovery completed for ${topicsRes.rows.length} course topics!`,
      summary
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  discoverForTopic,
  queueDiscoveredForTopic,
  batchDiscoverForCourse
};
