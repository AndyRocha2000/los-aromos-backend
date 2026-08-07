import sql from 'mssql';

// Configuracion de conexión a la base de datos
const dbConfig = {
    user: process.env.DB_USER || 'AndySamo_SQLLogin_1',
    password: process.env.DB_PASSWORD || 'f63o4m4jgo',
    server: process.env.DB_SERVER || 'DBLosAromos.mssql.somee.com',
    database: process.env.DB_NAME || 'DBLosAromos',
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

// Pool de conexiones
const poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(pool => {
        console.log('✅ Conexion exitosa a SQL Server');
        return pool;
    })
    .catch(err => {
        console.error('❌ Error de conexion a SQL Server: ', err);
        process.exit(1);
    });

// Función de utilidad para ejecutar procedimientos almacenados
export const execProc = async (procedureName, params = {}) => {
    const pool = await poolPromise;
    const request = pool.request();

    for (const [key, value] of Object.entries(params)) {
        request.input(key, value);
    }

    const result = await request.execute(procedureName);
    return result.recordset;
};

export { sql, poolPromise };