import { Router } from 'express';
import { body, param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getPlatos, 
    getPlatoById, 
    createPlato, 
    updatePlato, 
    deletePlato 
} from '../controllers/platos.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('El plato que estas intentando consultar no existe o no es valido.'),
    validateFields
];

const validatePlatoBody = [
    body('Plato_Nombre')
        .notEmpty().withMessage('El nombre del plato es obligatorio.').bail()
        .isString().withMessage('El nombre debe ser un texto.').bail()
        .isLength({ max: 50 }).withMessage('El nombre no puede superar los 50 caracteres.'),
    
    body('Plato_Descripcion')
        .notEmpty().withMessage('La descripcion del plato es obligatoria.').bail()
        .isString().withMessage('La descripcion debe ser un texto.').bail()
        .isLength({ max: 200 }).withMessage('La descripcion no puede superar los 200 caracteres.'),
    
    body('Plato_Foto')
        .optional({ checkFalsy: true })
        .isString().withMessage('La ruta o URL de la foto debe ser un texto.').bail()
        .isLength({ max: 200 }).withMessage('La ruta de la foto no puede superar los 200 caracteres.'),
    
    body('Dificultad_ID')
        .notEmpty().withMessage('La dificultad es obligatoria.').bail()
        .isInt({ min: 1 }).withMessage('La dificultad seleccionada no es valida.'),
    
    body('Plato_Precio')
        .notEmpty().withMessage('El precio es obligatorio.').bail()
        .isInt({ min: 0 }).withMessage('El precio debe ser un numero mayor o igual a 0.'),
    
    body('Categoria_ID')
        .notEmpty().withMessage('La categoria es obligatoria.').bail()
        .isInt({ min: 1 }).withMessage('La categoria seleccionada no es valida.'),
    
    validateFields
];

// Rutas de platos
router.get('/', getPlatos);
router.get('/:id', validateId, getPlatoById);
router.post('/', validatePlatoBody, createPlato);
router.put('/:id', [...validateId, ...validatePlatoBody], updatePlato);
router.delete('/:id', validateId, deletePlato);

export default router;