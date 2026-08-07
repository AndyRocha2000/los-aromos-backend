import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getCategorias, 
    getCategoriaById, 
    createCategoria, 
    updateCategoria, 
    deleteCategoria 
} from '../controllers/categorias.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('La categoria que estas intentando consultar no existe o no es valida.'),
    validateFields
];

const validateCategoriaBody = [
    body('Categoria_Nombre')
        .notEmpty().withMessage('El nombre de la categoria es obligatorio.').bail()
        .isString().withMessage('El nombre debe ser un texto.').bail()
        .isLength({ max: 30 }).withMessage('El nombre no puede exceder los 30 caracteres.').bail()
        .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑäëïöüÄËÏÖÜ\s]+$/)
        .withMessage('El nombre de la categoria solo puede contener letras y espacios.'),

    body('Categoria_Descripcion')
        .trim()
        .notEmpty().withMessage('La descripcion es obligatoria.').bail()
        .isString().withMessage('La descripcion debe ser un texto.').bail()
        .isLength({ max: 100 }).withMessage('La descripcion no puede exceder los 100 caracteres.'),

    body('Encargado_ID')
        .optional({ checkFalsy: true })
        .isInt({ min: 1 }).withMessage('El encargado seleccionado no es valido.'),

    validateFields
];

// Rutas de categorias
router.get('/', getCategorias);
router.get('/:id', validateId, getCategoriaById);
router.post('/', validateCategoriaBody, createCategoria);
router.put('/:id', [...validateId, ...validateCategoriaBody], updateCategoria);
router.delete('/:id', validateId, deleteCategoria);

export default router;