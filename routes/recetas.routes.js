import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import {
    getRecetaByPlatoId,
    createReceta,
    updateReceta
} from '../controllers/recetas.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('El plato que estás intentando consultar no existe o no es válido.'),
    validateFields
];

const validateRecetaBody = [
    body('Plato_ID')
        .notEmpty().withMessage('El plato que seleccionaste no es valido.').bail()
        .isInt({ min: 1 }).withMessage('El plato que seleccionaste no es valido.').bail(),
    body('Receta_Preparacion')
        .notEmpty().withMessage('Las instrucciones de la receta es obligatorio.').bail()
        .isString().withMessage('La preparacion debe ser un texto.').bail()
        .isLength({ max: 300 }).withMessage('La preparacion no puede superar los 300 caracteres.'),
    body('Ingredientes')
        .notEmpty().withMessage('Debes agregar al menos un ingrediente a la receta.').bail()
        .isArray({ min: 1 }).withMessage('Los ingredientes agregados no se pudieron procesar correctamente.').bail(),
    body('Ingredientes.*.Ingrediente_ID')
        .notEmpty().withMessage('El ingrediente seleccionado no es valido.').bail()
        .isInt({ min: 1 }).withMessage('El ingrediente seleccionado no es valido.').bail(),
    body('Ingredientes.*.Cantidad')
        .notEmpty().withMessage('La cantidad del ingrediente debe ser mayor a 0.').bail()
        .isFloat({ gt: 0 }).withMessage('La cantidad del ingrediente debe ser un numero mayor a 0.').bail(),
        
    validateFields
];

// Rutas de recetas
router.get('/:id', validateId, getRecetaByPlatoId);
router.post('/', validateRecetaBody, createReceta);
router.put('/:id', [...validateId, ...validateRecetaBody], updateReceta);

export default router;