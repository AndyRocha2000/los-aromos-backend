import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Consultar el listado completo de platos con su categoria
export const getPlatos = asyncHandler(async (req, res) => {
    const result = await execProc('List_Plato');
    res.json(result);
});

// GET por ID: Consultar la informacion detallada de un plato especifico, incluyendo su receta e ingredientes
export const getPlatoById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const platoResult = await execProc('Find_Plato_By_Id', { platoId: id });

    if (platoResult.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Plato no encontrado.' }]
        });
    }

    const data = platoResult[0];

    let ingredientes = [];
    if (data.Receta_ID) {
        ingredientes = await execProc('List_Ingredientes_By_Receta', { recetaId: data.Receta_ID });
    }

    const respuesta = {
        Plato_ID: data.Plato_ID,
        Plato_Nombre: data.Plato_Nombre,
        Plato_Descripcion: data.Plato_Descripcion,
        Plato_Foto: data.Plato_Foto,
        Dificultad_ID: data.Dificultad_ID,
        Dificultad_Nombre: data.Dificultad_Nombre,
        Plato_Precio: data.Plato_Precio,
        Categoria_ID: data.Categoria_ID,
        Categoria_Nombre: data.Categoria_Nombre,
        Receta: data.Receta_ID ? {
            Receta_ID: data.Receta_ID,
            Receta_Preparacion: data.Receta_Preparacion,
            Ingredientes: ingredientes
        } : null
    };

    res.json(respuesta);
});

// POST: Registrar un nuevo plato en el sistema
export const createPlato = asyncHandler(async (req, res) => {
    const { 
        Plato_Nombre, 
        Plato_Descripcion, 
        Plato_Foto, 
        Dificultad_ID, 
        Plato_Precio, 
        Categoria_ID 
    } = req.body;

    try {
        const result = await execProc('Insert_Plato', {
            nombre: Plato_Nombre,
            descripcion: Plato_Descripcion || null,
            foto: Plato_Foto || null,
            precio: Plato_Precio,
            dificultadId: Dificultad_ID,
            categoriaId: Categoria_ID
        });

        const newPlatoId = result[0].Plato_ID;

        res.status(201).json({ 
            message: 'Plato creado con exito', 
            Plato_ID: newPlatoId 
        });
    } catch (err) {
        // Control de duplicados por nombre
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Plato_Nombre', mensaje: 'Ya existe un plato con este nombre.' }]
            });
        }

        // Control si la categoria o la dificultad no existen
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'FK_Constraint', mensaje: 'La categoria o la dificultad seleccionada no existe.' }]
            });
        }

        throw err;
    }
});

// PUT: Modificar la informacion de un plato existente
export const updatePlato = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { 
        Plato_Nombre, 
        Plato_Descripcion, 
        Plato_Foto, 
        Dificultad_ID, 
        Plato_Precio, 
        Categoria_ID 
    } = req.body;

    try {
        await execProc('Update_Plato', {
            id,
            nombre: Plato_Nombre,
            descripcion: Plato_Descripcion || null,
            foto: Plato_Foto || null,
            precio: Plato_Precio,
            dificultadId: Dificultad_ID,
            categoriaId: Categoria_ID
        });

        res.json({ message: 'Plato actualizado con exito' });
    } catch (err) {
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Plato_Nombre', mensaje: 'Ya existe otro plato con este nombre.' }]
            });
        }

        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'FK_Constraint', mensaje: 'La categoria o la dificultad seleccionada no existe.' }]
            });
        }

        throw err;
    }
});

// DELETE: Eliminar un plato del sistema
export const deletePlato = asyncHandler(async (req, res) => {
    const { id } = req.params;

    try {
        await execProc('Delete_Plato', { platoId: id });
        res.json({ message: 'Plato eliminado con exito' });
    } catch (err) {
        // Control de bloqueo si el plato esta vinculado a menus o recetas
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'id', mensaje: 'No se puede eliminar el plato porque esta asignado a uno o mas menus o recetas. Elimina sus dependencias primero.' }]
            });
        }

        throw err;
    }
});