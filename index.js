import express from 'express';
import cors from 'cors';

// Rutas
import ingredientesRoutes from './routes/ingredientes.routes.js';
import tiposDocRoutes from './routes/tiposDoc.routes.js';
import unidadesRoutes from './routes/unidades.routes.js';
import dificultadesRoutes from './routes/dificultades.routes.js';
import platosRoutes from './routes/platos.routes.js';
import recetasRoutes from './routes/recetas.routes.js';
import encargadoRoutes from './routes/encargado.routes.js';
import menuRoutes from './routes/menu.routes.js';
import categoriasRoutes from './routes/categorias.routes.js';

// Importar el middleware de manejo de errores
import { errorHandler } from './middlewares/errorHandler.js';

// Iniciar app
const app = express();
const PORT = 5000;

// Middlewares iniciales
app.use(cors());
app.use(express.json());

// Rutas de la API
app.use('/api/ingredientes', ingredientesRoutes);
app.use('/api/tiposdoc', tiposDocRoutes);
app.use('/api/unidades', unidadesRoutes);
app.use('/api/dificultades', dificultadesRoutes);
app.use('/api/platos', platosRoutes);
app.use('/api/recetas', recetasRoutes);
app.use('/api/encargados', encargadoRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/categorias', categoriasRoutes);

// Control de errores centralizado
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});