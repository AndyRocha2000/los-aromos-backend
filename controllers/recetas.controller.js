import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET por PLATO ID: Obtener la receta asociada a un plato usando el ID
export const getRecetaByPlatoId = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await execProc('Get_Receta_By_Plato_Id', { platoId: id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'El plato especificado no existe.' }]
        });
    }

    const primeraFila = result[0];

    const respuesta = {
        Plato_ID: primeraFila.Plato_ID,
        Plato_Nombre: primeraFila.Plato_Nombre,
        Receta_ID: primeraFila.Receta_ID || null,
        Receta_Preparacion: primeraFila.Receta_Preparacion || '',
        Ingredientes: result
            .filter(row => row.Ingrediente_ID !== null)
            .map(row => ({
                Ingrediente_ID: row.Ingrediente_ID,
                Ingrediente_Nombre: row.Ingrediente_Nombre,
                REC_ING_Cantidad_Requerida: row.REC_ING_Cantidad_Requerida,
                Unidad_ID: row.Unidad_ID,
                Unidad_Nombre: row.Unidad_Nombre,
                Unidad_Abreviatura: row.Unidad_Abreviatura
            }))
    };

    res.json(respuesta);
});

// POST: Crear una nueva receta con sus ingredientes
export const createReceta = asyncHandler(async (req, res) => {
    const { Plato_ID, Receta_Preparacion, Ingredientes } = req.body;

    try {
        // Insertar la Receta
        const recetaResult = await execProc('Insert_Receta', {
            platoId: Plato_ID,
            preparacion: Receta_Preparacion || ''
        });

        const newRecetaId = recetaResult[0].Receta_ID;

        // Insertar ingredientes asociados
        if (Array.isArray(Ingredientes) && Ingredientes.length > 0) {
            for (const ing of Ingredientes) {
                await execProc('Insert_Receta_Ingrediente', {
                    recetaId: newRecetaId,
                    ingredienteId: ing.Ingrediente_ID,
                    cantidad: ing.Cantidad
                });
            }
        }

        res.status(201).json({ 
            message: 'Receta creada con exito', 
            Receta_ID: newRecetaId 
        });
    } catch (err) {
        // Unicidad de receta por plato
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Plato_ID', mensaje: 'Este plato ya cuenta con una receta registrada.' }]
            });
        }

        // Restriccion de Clave Foranea
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Plato_ID', mensaje: 'El plato o uno de los ingredientes especificados no existe.' }]
            });
        }

        throw err;
    }
});

// PUT: Actualizar receta e ingredientes
export const updateReceta = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { Plato_ID, Receta_Preparacion, Ingredientes } = req.body;

    try {
        // Actualizar datos base de la Receta
        await execProc('Update_Receta', {
            recetaId: id,
            platoId: Plato_ID,
            preparacion: Receta_Preparacion || ''
        });

        // Obtener los ingredientes actuales registrados en BD
        const actualesResult = await execProc('Get_Receta_Ingredientes_Simple', { recetaId: id });

        const actualesMap = new Map(
            actualesResult.map(row => [Number(row.Ingrediente_ID), Number(row.REC_ING_Cantidad_Requerida)])
        );

        const nuevosList = Array.isArray(Ingredientes) ? Ingredientes : [];
        const nuevosIds = nuevosList.map(item => Number(item.Ingrediente_ID));

        // Diferencias para agregar, quitar o actualizar
        const aEliminar = [...actualesMap.keys()].filter(ingId => !nuevosIds.includes(ingId));
        const aAgregar = nuevosList.filter(item => !actualesMap.has(Number(item.Ingrediente_ID)));
        const aActualizar = nuevosList.filter(item => {
            const idNum = Number(item.Ingrediente_ID);
            return actualesMap.has(idNum) && actualesMap.get(idNum) !== Number(item.Cantidad);
        });

        // Quitar ingredientes eliminados
        for (const ingId of aEliminar) {
            await execProc('Delete_Receta_Ingrediente', {
                recetaId: id,
                ingredienteId: ingId
            });
        }

        // Agregar nuevos ingredientes
        for (const ing of aAgregar) {
            await execProc('Insert_Receta_Ingrediente', {
                recetaId: id,
                ingredienteId: ing.Ingrediente_ID,
                cantidad: ing.Cantidad
            });
        }

        // Actualizar cantidades de ingredientes modificados
        for (const ing of aActualizar) {
            await execProc('Update_Receta_Ingrediente', {
                recetaId: id,
                ingredienteId: ing.Ingrediente_ID,
                cantidad: ing.Cantidad
            });
        }

        res.json({ message: 'Receta actualizada con exito' });
    } catch (err) {
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Ingredientes', mensaje: 'Uno o mas ingredientes especificados no existen.' }]
            });
        }

        throw err;
    }
});