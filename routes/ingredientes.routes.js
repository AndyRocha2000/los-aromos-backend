import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getIngredientes, 
    getIngredienteById,
    createIngrediente, 
    updateIngrediente, 
    deleteIngrediente 
} from '../controllers/ingredientes.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('El ingrediente que estas intentando consultar no existe o no es valido.'),
    validateFields
];

const validateIngredienteBody = [
    body('Ingrediente_Nombre')
        .notEmpty().withMessage('El nombre del ingrediente es obligatorio.').bail()
        .isString().withMessage('El nombre debe ser un texto.'),

    body('Ingrediente_Cantidad_Disp')
        .notEmpty().withMessage('La cantidad disponible es obligatoria.').bail()
        .isInt({ min: 0 }).withMessage('La cantidad disponible debe ser un numero mayor o igual a 0.'),

    body('Unidad_Medida_ID')
        .notEmpty().withMessage('La unidad de medida es obligatoria.').bail()
        .isInt({ min: 1 }).withMessage('La unidad de medida seleccionada no es valida.'),

    validateFields
];

// Rutas de ingredientes
router.get('/', getIngredientes);
router.get('/:id', validateId, getIngredienteById);
router.post('/', validateIngredienteBody, createIngrediente);
router.put('/:id', [...validateId, ...validateIngredienteBody], updateIngrediente);
router.delete('/:id', validateId, deleteIngrediente);

export default router;