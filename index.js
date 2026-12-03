require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// 1. Reemplaza el nodo "Obtener días libres" (SELECT)
app.get('/dias-libres/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const result = await pool.query(
      'SELECT * FROM public.dias_libres WHERE email = $1',
      [email]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Reemplaza el nodo "Restar días de vacaciones" (UPDATE)
app.put('/dias-libres/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { vacation_days } = req.body;
    const result = await pool.query(
      'UPDATE public.dias_libres SET vacation_days = $1 WHERE id = $2 RETURNING *',
      [vacation_days, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API corriendo en puerto ${PORT}`);
}); 