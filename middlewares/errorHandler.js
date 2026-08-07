// Wrapper para omitir try/catch en los controladores
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Middleware global de manejo de errores
export const errorHandler = (err, req, res, next) => {
    console.error('Error no controlado en el servidor:', err);

    // Error de conversion de datos en SQL
    if (err.number === 245) {
        return res.status(400).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'El parametro o ID enviado no tiene un formato valido.' }]
        });
    }

    const status = err.status || 500;
    const message = err.message || 'Error interno del servidor';

    res.status(status).json({
        ok: false,
        error: message
    });
};