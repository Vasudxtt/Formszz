import { query, getClient } from '../config/db.js';
import { generateAdmissionNumber } from '../utils/admissionNumber.js';
import { logActivity, ACTIONS } from './activityLogService.js';

// Columns returned to clients (admission_number is read-only output).
const RETURNING = `
  id, admission_number, name, course, year, dob, email,
  mobile_number, gender, address, photo_url, created_at, updated_at
`;

/**
 * List students with optional search and pagination.
 *
 * Search matches name, course, or admission_number via ILIKE.
 *
 * @param {{ search?: string, page?: number, limit?: number }} options
 * @returns {Promise<{ students: object[], total: number, page: number, totalPages: number }>}
 */
export const listStudents = async ({ search = '', page = 1, limit = 10 } = {}) => {
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (safePage - 1) * safeLimit;

  const params = [];
  let where = '';

  if (search && search.trim() !== '') {
    params.push(`%${search.trim()}%`);
    where = `WHERE name ILIKE $1 OR course ILIKE $1 OR admission_number ILIKE $1`;
  }

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM students ${where}`,
    params
  );
  const total = countResult.rows[0].total;

  const dataParams = [...params, safeLimit, offset];
  const limitIdx = dataParams.length - 1; // $N for limit
  const offsetIdx = dataParams.length; // $N for offset

  const dataResult = await query(
    `SELECT ${RETURNING}
       FROM students
       ${where}
      ORDER BY id DESC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    dataParams
  );

  return {
    students: dataResult.rows,
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

/**
 * Get a single student by id.
 * @returns {Promise<object|null>}
 */
export const getStudentById = async (id) => {
  const result = await query(
    `SELECT ${RETURNING} FROM students WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

/**
 * Create a student. Admission number is generated server-side inside the
 * transaction. Logs STUDENT_CREATED.
 *
 * @param {object} data - validated student fields
 * @returns {Promise<object>} the created student
 */
export const createStudent = async (data) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const admissionNumber = await generateAdmissionNumber(client);

    const result = await client.query(
      `INSERT INTO students
         (admission_number, name, course, year, dob, email,
          mobile_number, gender, address, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING ${RETURNING}`,
      [
        admissionNumber,
        data.name,
        data.course,
        data.year,
        data.dob,
        data.email,
        data.mobile_number,
        data.gender,
        data.address ?? null,
        data.photo_url ?? null,
      ]
    );

    const student = result.rows[0];
    await logActivity(ACTIONS.CREATED, student.id, client);

    await client.query('COMMIT');
    return student;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Update a student. admission_number is intentionally NOT updatable.
 * If photo_url is undefined, the existing photo is preserved.
 * Logs STUDENT_UPDATED. Returns null if the student does not exist.
 *
 * @param {number} id
 * @param {object} data - validated student fields (+ optional photo_url)
 * @returns {Promise<object|null>}
 */
export const updateStudent = async (id, data) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const existing = await client.query(
      'SELECT id, photo_url FROM students WHERE id = $1 FOR UPDATE',
      [id]
    );
    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    // Keep the current photo unless a new one was supplied.
    const photoUrl = data.photo_url !== undefined ? data.photo_url : existing.rows[0].photo_url;

    const result = await client.query(
      `UPDATE students
          SET name = $1,
              course = $2,
              year = $3,
              dob = $4,
              email = $5,
              mobile_number = $6,
              gender = $7,
              address = $8,
              photo_url = $9
        WHERE id = $10
      RETURNING ${RETURNING}`,
      [
        data.name,
        data.course,
        data.year,
        data.dob,
        data.email,
        data.mobile_number,
        data.gender,
        data.address ?? null,
        photoUrl,
        id,
      ]
    );

    const student = result.rows[0];
    await logActivity(ACTIONS.UPDATED, student.id, client);

    await client.query('COMMIT');
    return student;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Delete a student. Logs STUDENT_DELETED.
 * Returns the deleted student row, or null if not found.
 *
 * @param {number} id
 * @returns {Promise<object|null>}
 */
export const deleteStudent = async (id) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const found = await client.query(
      `SELECT ${RETURNING} FROM students WHERE id = $1 FOR UPDATE`,
      [id]
    );

    if (found.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const student = found.rows[0];

    // Log BEFORE deleting so the FK is satisfied; the activity row's
    // student_id is then auto-nulled by ON DELETE SET NULL.
    await logActivity(ACTIONS.DELETED, student.id, client);
    await client.query('DELETE FROM students WHERE id = $1', [id]);

    await client.query('COMMIT');
    return student;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};
