/**
 * Admission number generation.
 *
 * Format: ADM + 4-digit year + 4-digit zero-padded sequence (resets per year)
 *   ADM20260001, ADM20260002, ...
 *
 * The number is generated entirely on the backend and is never accepted from
 * the client. Generation runs inside the caller's transaction (an existing
 * pg client) so the read-max/insert pair is atomic and stays unique under
 * concurrent inserts.
 */

const PREFIX = 'ADM';
const SEQ_LENGTH = 4;

/**
 * Generate the next admission number for the current year using a transactional
 * client. Caller is responsible for BEGIN/COMMIT.
 *
 * @param {import('pg').PoolClient} client - a client already inside a transaction
 * @param {number} [year] - override the year (defaults to current year)
 * @returns {Promise<string>}
 */
export const generateAdmissionNumber = async (client, year = new Date().getFullYear()) => {
  const yearPrefix = `${PREFIX}${year}`;

  // Lock matching rows for the duration of the transaction so two concurrent
  // inserts cannot read the same max sequence.
  const { rows } = await client.query(
    `SELECT admission_number
       FROM students
      WHERE admission_number LIKE $1
      ORDER BY admission_number DESC
      LIMIT 1
      FOR UPDATE`,
    [`${yearPrefix}%`]
  );

  let nextSeq = 1;
  if (rows.length > 0) {
    const lastSeq = parseInt(rows[0].admission_number.slice(yearPrefix.length), 10);
    nextSeq = lastSeq + 1;
  }

  return `${yearPrefix}${String(nextSeq).padStart(SEQ_LENGTH, '0')}`;
};
