import { execProc } from '../db.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

// GET: Consultar el listado completo de menus con sus platos agrupados
export const getMenus = asyncHandler(async (req, res) => {
    const rows = await execProc('List_Menu');

    const menusMap = {};
    rows.forEach(row => {
        if (!menusMap[row.Menu_ID]) {
            menusMap[row.Menu_ID] = {
                Menu_ID: row.Menu_ID,
                Menu_Nombre: row.Menu_Nombre,
                Menu_Descripcion: row.Menu_Descripcion,
                Platos: []
            };
        }
        if (row.Plato_ID) {
            menusMap[row.Menu_ID].Platos.push({
                Plato_ID: row.Plato_ID,
                Plato_Nombre: row.Plato_Nombre,
                Plato_Foto: row.Plato_Foto,
                Plato_Precio: row.Plato_Precio
            });
        }
    });

    res.json(Object.values(menusMap));
});

// GET por ID: Consultar la informacion de un menu especifico y sus platos
export const getMenuById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const rows = await execProc('Find_Menu_By_Id', { id });

    if (rows.length === 0) {
        return res.status(404).json({
            ok: false,
            errores: [{ campo: 'id', mensaje: 'Menu no encontrado.' }]
        });
    }

    const menuData = {
        Menu_ID: rows[0].Menu_ID,
        Menu_Nombre: rows[0].Menu_Nombre,
        Menu_Descripcion: rows[0].Menu_Descripcion,
        Platos: rows
            .filter(row => row.Plato_ID !== null)
            .map(row => ({
                Plato_ID: row.Plato_ID,
                Plato_Nombre: row.Plato_Nombre,
                Plato_Foto: row.Plato_Foto,
                Plato_Precio: row.Plato_Precio
            }))
    };

    res.json(menuData);
});

// POST: Registrar un nuevo menu en el sistema
export const createMenu = asyncHandler(async (req, res) => {
    const { Menu_Nombre, Menu_Descripcion, platos } = req.body;

    try {
        // Insertar el Menu
        const menuResult = await execProc('Insert_Menu', {
            nombre: Menu_Nombre,
            descripcion: Menu_Descripcion || null
        });

        const newMenuId = menuResult[0].Menu_ID;

        // Asociar platos si fueron enviados
        if (Array.isArray(platos) && platos.length > 0) {
            for (const platoId of platos) {
                await execProc('Insert_MenuPlato', {
                    Menu_ID: newMenuId,
                    Plato_ID: platoId
                });
            }
        }

        res.status(201).json({
            message: 'Menu creado con exito',
            Menu_ID: newMenuId
        });
    } catch (err) {
        // Control de duplicados por nombre
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Menu_Nombre', mensaje: 'Ya existe un menu con este nombre.' }]
            });
        }

        // Control si uno o mas platos no existen
        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'platos', mensaje: 'Uno o mas platos seleccionados no existen.' }]
            });
        }

        throw err;
    }
});

// PUT: Modificar la informacion de un menu existente
export const updateMenu = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { Menu_Nombre, Menu_Descripcion, platos } = req.body;

    try {
        // Actualizar datos generales del Menu
        await execProc('Update_Menu', {
            id,
            nombre: Menu_Nombre,
            descripcion: Menu_Descripcion || null
        });

        // Obtener los platos registrados actualmente
        const actualesRows = await execProc('Get_Menu_Platos_Ids', { menuId: id });
        const actualesIds = actualesRows.map(row => row.Plato_ID);
        const nuevosIds = Array.isArray(platos) ? platos.map(Number) : [];

        // Diferencias
        const aEliminar = actualesIds.filter(platoId => !nuevosIds.includes(platoId));
        const aAgregar = nuevosIds.filter(platoId => !actualesIds.includes(platoId));

        // Eliminar desasociados
        for (const platoId of aEliminar) {
            await execProc('Delete_MenuPlato', {
                menuId: id,
                platoId
            });
        }

        // Agregar nuevos
        for (const platoId of aAgregar) {
            await execProc('Insert_MenuPlato', {
                Menu_ID: id,
                Plato_ID: platoId
            });
        }

        res.json({ message: 'Menu actualizado con exito' });
    } catch (err) {
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Menu_Nombre', mensaje: 'Ya existe otro menu con este nombre.' }]
            });
        }

        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'platos', mensaje: 'Uno o mas platos seleccionados no existen.' }]
            });
        }

        throw err;
    }
});

// DELETE: Eliminar un menu del sistema
export const deleteMenu = asyncHandler(async (req, res) => {
    const { id } = req.params;

    await execProc('Delete_Menu', { id });
    res.json({ message: 'Menu eliminado con exito' });
});

// POST: Agregar un plato individual al menu
export const addPlatoToMenu = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { Plato_ID } = req.body;

    try {
        await execProc('Insert_MenuPlato', {
            Menu_ID: id,
            Plato_ID
        });

        res.status(201).json({ message: 'Plato agregado al menu con exito' });
    } catch (err) {
        if (err.number === 2627 || err.number === 2601) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Plato_ID', mensaje: 'Este plato ya forma parte de este menu.' }]
            });
        }

        if (err.number === 547) {
            return res.status(400).json({
                ok: false,
                errores: [{ campo: 'Plato_ID', mensaje: 'El plato o el menu especificado no existe.' }]
            });
        }

        throw err;
    }
});

// DELETE: Quitar un plato individual del menu
export const removePlatoFromMenu = asyncHandler(async (req, res) => {
    const { id, platoId } = req.params;

    await execProc('Delete_MenuPlato', {
        menuId: id,
        platoId
    });

    res.json({ message: 'Plato quitado del menu con exito' });
});