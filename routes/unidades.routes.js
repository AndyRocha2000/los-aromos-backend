import { Router } from 'express';
import { param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getUnidadesMedida, 
    getUnidadMedidaById 
} from '../controllers/unidades.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('La unidad de medida que estás intentando consultar no existe o no es válida.'),
    
    validateFields
];

// Rutas de unidades de medida
router.get('/', getUnidadesMedida);
router.get('/:id', validateId, getUnidadMedidaById);

export default router;