require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración requerida para entornos detrás de balanceadores (HAProxy/Apache)
// Permite confiar en headers como X-Forwarded-For y obtener la IP real del cliente.
app.set('trust proxy', true);

// Middlewares
app.use(cors());
app.use(express.json()); // Body parser integrado
app.use(express.urlencoded({ extended: true }));

// Servir la vista principal (Frontend)
app.use(express.static(path.join(__dirname, 'public')));

// Diseño Stateless REST API para evitar conflictos en balanceadores
// --- Rutas CRUD para la tabla principal: BECAS ---

// Obtener todas las becas (Read)
app.get('/api/becas', async (req, res, next) => {
    try {
        const [rows] = await db.query('SELECT BECAS_ID, NOMBRE, DURACION, UNIDAD_DURACION, NUMERO_PLAZAS, MONTO_PAGO, CATALOGO_ESTATUS_ID FROM BECAS');
        res.json(rows);
    } catch (err) {
        next(err);
    }
});

// Obtener una beca específica (Read One)
app.get('/api/becas/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        const [rows] = await db.query('SELECT * FROM BECAS WHERE BECAS_ID = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Beca no encontrada.' });
        }
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// Crear una nueva beca (Create)
app.post('/api/becas', async (req, res, next) => {
    const { NOMBRE, DURACION, UNIDAD_DURACION, NUMERO_PLAZAS, MONTO_PAGO } = req.body;
    try {
        // En un esquema Oracle real (como en el script) habría secuencias, 
        // asumiendo auto_increment en MySQL para BECAS_ID
        const [result] = await db.query(
            `INSERT INTO BECAS (NOMBRE, DURACION, UNIDAD_DURACION, NUMERO_PLAZAS, MONTO_PAGO, CATALOGO_ESTATUS_ID) 
             VALUES (?, ?, ?, ?, ?, 1)`,
            [NOMBRE, DURACION, UNIDAD_DURACION, NUMERO_PLAZAS, MONTO_PAGO]
        );
        res.status(201).json({ message: 'Beca registrada exitosamente.', id: result.insertId });
    } catch (err) {
        next(err);
    }
});

// Actualizar una beca existente (Update)
app.put('/api/becas/:id', async (req, res, next) => {
    const id = req.params.id;
    const { NOMBRE, DURACION, UNIDAD_DURACION, NUMERO_PLAZAS, MONTO_PAGO } = req.body;
    try {
        const [result] = await db.query(
            `UPDATE BECAS SET NOMBRE = ?, DURACION = ?, UNIDAD_DURACION = ?, 
             NUMERO_PLAZAS = ?, MONTO_PAGO = ? WHERE BECAS_ID = ?`,
            [NOMBRE, DURACION, UNIDAD_DURACION, NUMERO_PLAZAS, MONTO_PAGO, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Beca no encontrada o no hubo cambios.' });
        }
        res.json({ message: 'Beca actualizada correctamente.' });
    } catch (err) {
        next(err);
    }
});

// Eliminar una beca (Delete)
app.delete('/api/becas/:id', async (req, res, next) => {
    const id = req.params.id;
    try {
        const [result] = await db.query('DELETE FROM BECAS WHERE BECAS_ID = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Beca no encontrada.' });
        }
        res.json({ message: 'Beca eliminada.' });
    } catch (err) {
        next(err);
    }
});

// Endpoint de validación de salud para HAProxy
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

// --- Manejador Global de Errores (Error Middleware) ---
// Captura fallas de conexión y restricciones de Foreign Keys de MySQL
app.use((err, req, res, next) => {
    console.error('[Error Crítico]', err.message);

    // Fallos por Foreign Keys
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
            error: 'Conflict',
            message: 'No se puede eliminar el registro porque tiene datos dependientes (Violación de Foreign Key).'
        });
    }

    // Fallos de conexión a BD u otras capas de red
    if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
        return res.status(503).json({
            error: 'Service Unavailable',
            message: 'Error grave en el backend o BD inalcanzable. Verifique HAProxy/MySQL.',
            details: err.code
        });
    }

    // Manejo general
    res.status(500).json({
        error: 'Internal Server Error',
        message: 'Ocurrió un error procesando su solicitud.',
        raw: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor backend operando en puerto ${PORT}`);
    console.log(`🛡️ Middleware de Proxy Activo (HAProxy Compatible)`);
});
