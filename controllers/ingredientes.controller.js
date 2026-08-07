import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Consultar el listado completo de ingredientes
export const getIngredientes = asyncHandler(async (req, res) => {
    const result = await execProc('List_Ingrediente');
    res.json(result);
});

// GET por ID: Consultar la informacion de un ingrediente especifico
export const getIngredienteById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await execProc('Find_Ingrediente', { id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Ingrediente no encontrado.' }]
        });
    }

    res.json(result[0]);
});

// POST: Registrar un nuevo ingrediente en el sistema
export const createIngrediente = asyncHandler(async (req, res) => {
    const { Ingrediente_Nombre, Ingrediente_Cantidad_Disp, Unidad_Medida_ID } = req.body;

    try {
        const result = await execProc('Insert_Ingrediente', {
            nombre: Ingrediente_Nombre,
            cantidad: Ingrediente_Cantidad_Disp,
            unidadId: Unidad_Medida_ID
        });

        const insertedId = result[0][''];

        res.status(201).json({ 
            message: 'Ingrediente creado con exito',
            id: insertedId 
        });
    } catch (err) {
        // Control de duplicados por nombre
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Ingrediente_Nombre', mensaje: 'Ya existe un ingrediente con este nombre.' }]
            });
        }

        // Control si la unidad de medida no existe
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Unidad_Medida_ID', mensaje: 'La unidad de medida seleccionada no existe.' }]
            });
        }

        throw err;
    }
});

// PUT: Modificar la informacion de un ingrediente existente
export const updateIngrediente = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { Ingrediente_Nombre, Ingrediente_Cantidad_Disp, Unidad_Medida_ID } = req.body;

    try {
        await execProc('Update_Ingrediente', {
            id,
            nombre: Ingrediente_Nombre,
            cantidad: Ingrediente_Cantidad_Disp,
            unidadId: Unidad_Medida_ID
        });

        res.json({ message: 'Ingrediente actualizado con exito' });
    } catch (err) {
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Ingrediente_Nombre', mensaje: 'Ya existe otro ingrediente con este nombre.' }]
            });
        }

        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Unidad_Medida_ID', mensaje: 'La unidad de medida seleccionada no existe.' }]
            });
        }

        throw err;
    }
});

// DELETE: Eliminar un ingrediente del sistema
export const deleteIngrediente = asyncHandler(async (req, res) => {
    const { id } = req.params;

    try {
        await execProc('Delete_Ingrediente', { id });
        res.json({ message: 'Ingrediente eliminado con exito' });
    } catch (err) {
        // Control de bloqueo si el ingrediente forma parte de una receta
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'id', mensaje: 'No se puede eliminar porque esta asociado a una receta.' }]
            });
        }

        throw err;
    }
});