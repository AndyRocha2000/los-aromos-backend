import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Consultar el listado completo de encargados
export const getEncargados = asyncHandler(async (req, res) => {
    const result = await execProc('List_Encargado');
    res.json(result);
});

// GET: Consultar la lista de tipos de documento disponibles
export const getTiposDoc = asyncHandler(async (req, res) => {
    const result = await execProc('List_TipoDoc');
    res.json(result);
});

// GET por ID: Consultar la informacion de un encargado especifico
export const getEncargadoById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await execProc('Find_Encargado', { id });

    if (result.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Encargado no encontrado.' }]
        });
    }

    res.json(result[0]);
});

// POST: Registrar un nuevo encargado en el sistema
export const createEncargado = asyncHandler(async (req, res) => {
    const { 
        Encargado_Nombre, 
        Encargado_Apellido, 
        Tipo_Doc_ID, 
        Encargado_Documento, 
        Encargado_Mail, 
        Encargado_Tel, 
        Encargado_Direccion 
    } = req.body;

    try {
        const result = await execProc('Insert_Encargado', {
            nombre: Encargado_Nombre,
            apellido: Encargado_Apellido,
            tipoDocId: Tipo_Doc_ID,
            documento: Encargado_Documento,
            mail: Encargado_Mail || null,
            tel: Encargado_Tel || null,
            direccion: Encargado_Direccion || null
        });

        const insertedId = result[0]?.Encargado_ID || result[0]?.[''];

        res.status(201).json({ 
            message: 'Encargado creado con exito',
            id: insertedId 
        });
    } catch (err) {
        // Control de duplicados por documento o correo
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Encargado_Documento', mensaje: 'El documento o correo electronico ya pertenece a otro encargado.' }]
            });
        }

        // Control si el tipo de documento no existe
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Tipo_Doc_ID', mensaje: 'El tipo de documento seleccionado no existe.' }]
            });
        }

        throw err;
    }
});

// PUT: Modificar la informacion personal y de contacto de un encargado existente
export const updateEncargado = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { 
        Encargado_Nombre, 
        Encargado_Apellido, 
        Encargado_Mail, 
        Encargado_Tel, 
        Encargado_Direccion 
    } = req.body;

    try {
        await execProc('Update_Encargado', {
            id,
            nombre: Encargado_Nombre,
            apellido: Encargado_Apellido,
            mail: Encargado_Mail || null,
            tel: Encargado_Tel || null,
            direccion: Encargado_Direccion || null
        });

        res.json({ message: 'Encargado actualizado con exito' });
    } catch (err) {
        // Control de duplicados por correo
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Encargado_Mail', mensaje: 'El correo electronico ya pertenece a otro encargado.' }]
            });
        }

        throw err;
    }
});

// DELETE: Eliminar un encargado del sistema
export const deleteEncargado = asyncHandler(async (req, res) => {
    const { id } = req.params;

    try {
        await execProc('Delete_Encargado', { id });
        res.json({ message: 'Encargado eliminado con exito' });
    } catch (err) {
        // Control de bloqueo si el encargado esta asignado a alguna categoria
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'id', mensaje: 'No se puede eliminar el encargado porque esta asignado a una o mas categorias.' }]
            });
        }

        throw err;
    }
});