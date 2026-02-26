const mysql = require('mysql2/promise');

// Configuración del Pool de conexiones para optimizar el rendimiento y 
// manejar múltiples solicitudes simultáneas de manera eficiente.
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'AdminPass!',
    database: process.env.DB_NAME || 'becas',
    waitForConnections: true,
    connectionLimit: 10,  // Ajustable según la carga esperada
    queueLimit: 0
});

// Comprobación inicial de la conexión
pool.getConnection()
    .then(connection => {
        console.log('✅ Conexión a MySQL (Pool) establecida correctamente.');
        connection.release(); // Liberamos la conexión de vuelta al pool
    })
    .catch(err => {
        console.error('❌ Error al conectar a la base de datos:', err.message);
    });

module.exports = pool;
