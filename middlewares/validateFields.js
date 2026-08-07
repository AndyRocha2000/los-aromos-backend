import { validationResult } from 'express-validator';

// Middleware para verificar los resultados de las validaciones
export const validateFields = (req, res, next) => {
    const errors = validationResult(req);

    // Si existen errores de validacion se retorna respuesta 400
    if (!errors.isEmpty()) {
        const formattedErrors = errors.array().map(err => ({
            campo: err.path,
            mensaje: err.msg
        }));

        return res.status(400).json({
            ok: false,
            errores: formattedErrors
        });
    }

    next();
};