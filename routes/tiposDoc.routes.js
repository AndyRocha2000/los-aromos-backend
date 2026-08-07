import { Router } from 'express';
import { param } from 'express-validator';
import { validateFields } from '../middlewares/validateFields.js';
import { 
    getTiposDoc, 
    getTipoDocById 
} from '../controllers/tiposDoc.controller.js';

const router = Router();

// Validaciones
const validateId = [
    param('id').isInt({ min: 1 }).withMessage('El tipo de documento que estás intentando consultar no existe o no es válido.'),
    
    validateFields
];

// Rutas de tipos de documento
router.get('/', getTiposDoc);
router.get('/:id', validateId, getTipoDocById);

export default router;