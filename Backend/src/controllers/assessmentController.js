const db = require('../config/db');

/**
 * Get assessment questions for a topic
 */
async function getTopicAssessment(req, res, next) {
  try {
    const { topicId } = req.params;

    const assessRes = await db.query(
      `SELECT * FROM topic_assessments WHERE topic_id = $1 LIMIT 1`,
      [topicId]
    );

    if (assessRes.rows.length === 0) {
      return res.json({
        success: true,
        assessment: null,
        message: 'No practice assessment currently available for this topic.'
      });
    }

    const assessment = assessRes.rows[0];

    const questionsRes = await db.query(
      `SELECT id, assessment_id, question_text, options
       FROM assessment_questions
       WHERE assessment_id = $1
       ORDER BY id ASC`,
      [assessment.id]
    );

    res.json({
      success: true,
      assessment,
      questions: questionsRes.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Submit answers to evaluate understanding & readiness
 */
async function submitAssessment(req, res, next) {
  try {
    const { id } = req.params; // assessmentId
    const { answers } = req.body; // { questionId: selectedIndex, ... }

    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid submission answers.' });
    }

    const questionsRes = await db.query(
      `SELECT id, question_text, correct_option_index, explanation, options
       FROM assessment_questions
       WHERE assessment_id = $1`,
      [id]
    );

    let correctCount = 0;
    const totalQuestions = questionsRes.rows.length;
    const feedback = [];

    for (const q of questionsRes.rows) {
      const selected = answers[q.id];
      const isCorrect = selected === q.correct_option_index;
      if (isCorrect) correctCount++;

      feedback.push({
        questionId: q.id,
        questionText: q.question_text,
        selectedOptionIndex: selected,
        correctOptionIndex: q.correct_option_index,
        isCorrect,
        explanation: q.explanation
      });
    }

    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    let readinessLevel = 'Needs Revision';
    if (percentage >= 80) readinessLevel = 'High Readiness / Exam Prepared';
    else if (percentage >= 50) readinessLevel = 'Moderate Understanding';

    res.json({
      success: true,
      score: correctCount,
      total: totalQuestions,
      percentage,
      readinessLevel,
      feedback
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTopicAssessment,
  submitAssessment
};
