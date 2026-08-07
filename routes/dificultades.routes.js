import { Router } from 'express';
import { param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getDificultades, 
    getDificultadById 
} from '../controllers/dificultades.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('La dificultad que estas intentando consultar no existe o no es valida.'),
    validateFields
];

// Rutas de dificultades
router.get('/', getDificultades);
router.get('/:id', validateId, getDificultadById);

export default router;