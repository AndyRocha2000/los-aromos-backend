import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Obtener todas las unidades de medida
export const getUnidadesMedida = asyncHandler(async (req, res) => {
    const result = await execProc('List_UnidadesMedida');
    res.json(result);
});

// GET por ID: Obtener una unidad por ID
export const getUnidadMedidaById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await execProc('Find_UnidadesMedida', { id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Unidad de medida no encontrada.' }]
        });
    }

    res.json(result[0]);
});