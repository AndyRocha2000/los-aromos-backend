import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Obtener todos los tipos de documento
export const getTiposDoc = asyncHandler(async (req, res) => {
    const result = await execProc('List_TipoDoc');
    res.json(result);
});

// GET por ID: Obtener un tipo de documento por ID
export const getTipoDocById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await execProc('Find_TipoDoc', { id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Tipo de documento no encontrado.' }]
        });
    }

    res.json(result[0]);
});