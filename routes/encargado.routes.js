import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getEncargados, 
    getTiposDoc, 
    getEncargadoById, 
    createEncargado, 
    updateEncargado, 
    deleteEncargado 
} from '../controllers/encargado.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('El encargado que estas intentando consultar no existe o no es valido.'),
    validateFields
];

const validateNombreApellido = [
    body('Encargado_Nombre')
        .notEmpty().withMessage('El nombre es obligatorio.').bail()
        .isString().withMessage('El nombre debe ser un texto.').bail()
        .isLength({ max: 40 }).withMessage('El nombre no puede superar los 40 caracteres.'),

    body('Encargado_Apellido')
        .notEmpty().withMessage('El apellido es obligatorio.').bail()
        .isString().withMessage('El apellido debe ser un texto.').bail()
        .isLength({ max: 50 }).withMessage('El apellido no puede superar los 50 caracteres.'),

    body('Encargado_Mail')
        .optional({ checkFalsy: true })
        .isEmail().withMessage('El formato del correo electronico no es valido.').bail()
        .isLength({ max: 50 }).withMessage('El correo electronico no puede superar los 50 caracteres.'),

    body('Encargado_Tel')
        .optional({ checkFalsy: true })
        .isString().withMessage('El telefono debe ser un texto.').bail()
        .isLength({ max: 15 }).withMessage('El telefono no puede superar los 15 caracteres.'),

    body('Encargado_Direccion')
        .optional({ checkFalsy: true })
        .isString().withMessage('La direccion debe ser un texto.').bail()
        .isLength({ max: 100 }).withMessage('La direccion no puede superar los 100 caracteres.')
];

const validateCreateEncargado = [
    ...validateNombreApellido,
    body('Tipo_Doc_ID')
        .notEmpty().withMessage('El tipo de documento es obligatorio.').bail()
        .isInt({ min: 1 }).withMessage('El tipo de documento seleccionado no es valido.'),

    body('Encargado_Documento')
        .notEmpty().withMessage('El numero de documento es obligatorio.').bail()
        .isInt({ min: 1 }).withMessage('El numero de documento debe ser un numero valido.'),

    validateFields
];

const validateUpdateEncargado = [
    ...validateId,
    ...validateNombreApellido,
    validateFields
];

// Rutas de encargados
router.get('/', getEncargados);
router.get('/tipos-doc', getTiposDoc);
router.get('/:id', validateId, getEncargadoById);
router.post('/', validateCreateEncargado, createEncargado);
router.put('/:id', validateUpdateEncargado, updateEncargado);
router.delete('/:id', validateId, deleteEncargado);

export default router;