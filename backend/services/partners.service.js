import pool from '../db/pool.js';

export async function listPartners({ type } = {}) {
  const params = [];
  let query = 'SELECT * FROM partners';
  if (type) {
    query += ' WHERE type = $1';
    params.push(type);
  }
  query += ' ORDER BY name';
  const { rows } = await pool.query(query, params);
  return rows;
}

export async function createPartner({ name, type, phone, email }) {
  const validTypes = ['customer', 'vendor', 'both'];
  if (!validTypes.includes(type)) {
    const err = new Error('type must be customer, vendor, or both');
    err.status = 400;
    throw err;
  }

  const { rows } = await pool.query(
    `INSERT INTO partners (name, type, phone, email)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, type, phone || null, email || null]
  );
  return rows[0];
}

/** Find vendor by name or create new vendor partner */
export async function findOrCreateVendor(name) {
  const trimmed = name?.trim();
  if (!trimmed) {
    const err = new Error('Vendor name is required');
    err.status = 400;
    throw err;
  }

  const existing = await pool.query(
    `SELECT * FROM partners WHERE LOWER(name) = LOWER($1) AND type IN ('vendor', 'both') LIMIT 1`,
    [trimmed]
  );
  if (existing.rows.length > 0) return existing.rows[0];

  return createPartner({ name: trimmed, type: 'vendor' });
}

export async function getPartnerById(id) {
  const { rows } = await pool.query(`SELECT * FROM partners WHERE id = $1`, [
    id,
  ]);
  if (rows.length === 0) {
    const err = new Error('Partner not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}
