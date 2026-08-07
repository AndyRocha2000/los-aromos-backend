import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Consultar el listado completo de niveles de dificultad
export const getDificultades = asyncHandler(async (req, res) => {
    const result = await execProc('List_Dificultad');
    res.json(result);
});

// GET por ID: Consultar la informacion de una dificultad especifica
export const getDificultadById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await execProc('Find_Dificultad', { id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Dificultad no encontrada.' }]
        });
    }

    res.json(result[0]);
});