import { query } from '../config/db.js';

export const ACTIONS = {
  CREATED: 'STUDENT_CREATED',
  UPDATED: 'STUDENT_UPDATED',
  DELETED: 'STUDENT_DELETED',
};

/**
 * Record an activity log entry.
 *
 * @param {string} action - one of ACTIONS
 * @param {number|null} studentId
 * @param {import('pg').PoolClient} [client] - optional transactional client;
 *        falls back to the pool when omitted.
 */
export const logActivity = async (action, studentId, client) => {
  const runner = client ?? { query };
  await runner.query(
    'INSERT INTO activity_logs (student_id, action) VALUES ($1, $2)',
    [studentId, action]
  );
};
