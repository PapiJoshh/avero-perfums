// routes/productos.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

// GET /api/productos — todos o filtrados por categoría
router.get('/', async (req, res) => {
  try {
    const { categoria } = req.query;
    let sql    = 'SELECT * FROM productos WHERE activo = 1';
    const params = [];
    if (categoria && categoria !== 'todos') {
      sql += ' AND categoria = ?';
      params.push(categoria);
    }
    sql += ' ORDER BY creado_en DESC';
    const [rows] = await db.query(sql, params);
    res.json({ ok: true, productos: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /api/productos/:id — un producto
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM productos WHERE id = ? AND activo = 1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ ok: false, error: 'No encontrado' });
    res.json({ ok: true, producto: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
