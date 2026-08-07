import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Consultar el listado completo de categorias
export const getCategorias = asyncHandler(async (req, res) => {
    const result = await execProc('List_Categoria');
    res.json(result);
});

// GET por ID: Consultar la informacion de una categoria especifica
export const getCategoriaById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await execProc('Find_Categoria', { id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Categoria no encontrada.' }]
        });
    }

    res.json(result[0]);
});

// POST: Registrar una nueva categoria en el sistema
export const createCategoria = asyncHandler(async (req, res) => {
    const { Categoria_Nombre, Categoria_Descripcion, Encargado_ID } = req.body;

    try {
        const result = await execProc('Insert_Categoria', {
            nombre: Categoria_Nombre,
            descripcion: Categoria_Descripcion || null,
            encargadoId: Encargado_ID || null
        });

        const insertedId = result[0][''];

        res.status(201).json({ 
            message: 'Categoria creada con exito',
            id: insertedId 
        });
    } catch (err) {
        // Control de duplicados por nombre
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Categoria_Nombre', mensaje: 'Ya existe una categoria con este nombre.' }]
            });
        }

        // Control si el encargado no existe
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Encargado_ID', mensaje: 'El encargado seleccionado no existe.' }]
            });
        }

        throw err;
    }
});

// PUT: Modificar la informacion de una categoria existente
export const updateCategoria = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { Categoria_Nombre, Categoria_Descripcion, Encargado_ID } = req.body;

    try {
        await execProc('Update_Categoria', {
            id,
            nombre: Categoria_Nombre,
            descripcion: Categoria_Descripcion || null,
            encargadoId: Encargado_ID || null
        });

        res.json({ message: 'Categoria actualizada con exito' });
    } catch (err) {
        // Control de duplicados por nombre
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Categoria_Nombre', mensaje: 'Ya existe otra categoria con este nombre.' }]
            });
        }

        // Control si el encargado no existe
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Encargado_ID', mensaje: 'El encargado seleccionado no existe.' }]
            });
        }

        throw err;
    }
});

// DELETE: Eliminar una categoria del sistema
export const deleteCategoria = asyncHandler(async (req, res) => {
    const { id } = req.params;

    try {
        await execProc('Delete_Categoria', { id });
        res.json({ message: 'Categoria eliminada con exito' });
    } catch (err) {
        // Control de bloqueo si la categoria tiene platos asociados
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'id', mensaje: 'No se puede eliminar la categoria porque tiene platos asociados.' }]
            });
        }

        throw err;
    }
});