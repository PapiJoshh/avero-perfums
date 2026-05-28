// routes/carrito.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

// Todos los endpoints usan sesion_id (string del frontend)

// GET /api/carrito/:sesionId — obtener carrito
router.get('/:sesionId', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.id, c.cantidad, c.producto_id,
              p.nombre, p.marca, p.precio, p.badge, p.imagen_url,
              (p.precio * c.cantidad) AS subtotal
       FROM carrito c
       JOIN productos p ON p.id = c.producto_id
       WHERE c.sesion_id = ? AND p.activo = 1
       ORDER BY c.agregado_en ASC`,
      [req.params.sesionId]
    );
    const total = rows.reduce((s, i) => s + parseFloat(i.subtotal), 0);
    res.json({ ok: true, items: rows, total: total.toFixed(2) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/carrito — agregar producto
router.post('/', async (req, res) => {
  try {
    const { sesion_id, producto_id, cantidad = 1 } = req.body;
    if (!sesion_id || !producto_id)
      return res.status(400).json({ ok: false, error: 'Faltan datos' });

    // ¿Ya existe en el carrito?
    const [existing] = await db.query(
      'SELECT id, cantidad FROM carrito WHERE sesion_id = ? AND producto_id = ?',
      [sesion_id, producto_id]
    );

    if (existing.length) {
      await db.query(
        'UPDATE carrito SET cantidad = cantidad + ? WHERE id = ?',
        [cantidad, existing[0].id]
      );
    } else {
      // Verificar stock
      const [prod] = await db.query('SELECT stock FROM productos WHERE id = ?', [producto_id]);
      if (!prod.length) return res.status(404).json({ ok: false, error: 'Producto no existe' });
      if (prod[0].stock < cantidad) return res.status(400).json({ ok: false, error: 'Sin stock suficiente' });

      await db.query(
        'INSERT INTO carrito (sesion_id, producto_id, cantidad) VALUES (?, ?, ?)',
        [sesion_id, producto_id, cantidad]
      );
    }

    res.json({ ok: true, mensaje: 'Producto agregado al carrito' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// PUT /api/carrito/:itemId — cambiar cantidad
router.put('/:itemId', async (req, res) => {
  try {
    const { cantidad } = req.body;
    if (cantidad <= 0) {
      await db.query('DELETE FROM carrito WHERE id = ?', [req.params.itemId]);
    } else {
      await db.query('UPDATE carrito SET cantidad = ? WHERE id = ?', [cantidad, req.params.itemId]);
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// DELETE /api/carrito/:itemId — eliminar item
router.delete('/:itemId', async (req, res) => {
  try {
    await db.query('DELETE FROM carrito WHERE id = ?', [req.params.itemId]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// DELETE /api/carrito/limpiar/:sesionId — vaciar carrito
router.delete('/limpiar/:sesionId', async (req, res) => {
  try {
    await db.query('DELETE FROM carrito WHERE sesion_id = ?', [req.params.sesionId]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
