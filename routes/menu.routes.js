import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getMenus, 
    getMenuById, 
    createMenu, 
    updateMenu, 
    deleteMenu,
    addPlatoToMenu,
    removePlatoFromMenu
} from '../controllers/menu.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('El menu que estas intentando consultar no existe o no es valido.'),
    validateFields
];

const validateMenuPlatoParams = [
    param('id').isInt({ min: 1 }).withMessage('El menu seleccionado no existe o no es valido.'),
    param('platoId').isInt({ min: 1 }).withMessage('El plato seleccionado no existe o no es valido.'),
    validateFields
];

const validateMenuBody = [
    body('Menu_Nombre')
        .notEmpty().withMessage('El nombre del menu es obligatorio.').bail()
        .isString().withMessage('El nombre debe ser un texto.').bail()
        .isLength({ max: 50 }).withMessage('El nombre no puede superar los 50 caracteres.'),

    body('Menu_Descripcion')
        .notEmpty().withMessage('La descripcion del menu es obligatoria.').bail()
        .isString().withMessage('La descripcion debe ser un texto.').bail()
        .isLength({ max: 200 }).withMessage('La descripcion no puede superar los 200 caracteres.'),

    body('platos')
        .optional()
        .isArray().withMessage('El menu no se pudo subir por un problema con los platos.'),

    body('platos.*')
        .isInt({ min: 1 }).withMessage('El plato que intentas ingresar es invalido.'),

    validateFields
];

const validateAddPlatoBody = [
    param('id').isInt({ min: 1 }).withMessage('El menu seleccionado no existe o no es valido.'),
    body('Plato_ID')
        .notEmpty().withMessage('El plato que seleccionaste no es valido.').bail()
        .isInt({ min: 1 }).withMessage('El plato que seleccionaste no es valido.'),
    validateFields
];

// Rutas de menus
router.get('/', getMenus);
router.get('/:id', validateId, getMenuById);
router.post('/', validateMenuBody, createMenu);
router.put('/:id', [...validateId, ...validateMenuBody], updateMenu);
router.delete('/:id', validateId, deleteMenu);

// Rutas para asociar / desasociar platos
router.post('/:id/platos', validateAddPlatoBody, addPlatoToMenu);
router.delete('/:id/platos/:platoId', validateMenuPlatoParams, removePlatoFromMenu);

export default router;