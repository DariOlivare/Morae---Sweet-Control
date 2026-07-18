/* [FILE]: src/components/Layout/constants.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de DashboardLayout.jsx (DT-MODULARIZACIÓN 2ª ronda), sin cambio de lógica
*/
/**
 * @module components/Layout/constants
 * @description Valores fijos del layout principal — módulos de
 * navegación y diccionario de roles para visualización.
 */
import { Boxes, BookOpen, ChefHat, BarChart3 } from 'lucide-react';

export const MENU_ITEMS = [
  {
    id:        'analisis',
    label:     'Análisis de Datos',
    icon:      BarChart3,
    isRoadmap: false,
  },
  {
    id:        'insumos',
    label:     'Almacén de Insumos',
    icon:      Boxes,
    isRoadmap: false,
  },
  {
    id:        'recetas',
    label:     'Recetario Maestro',
    icon:      BookOpen,
    isRoadmap: false,
  },
  {
    id:        'produccion',
    label:     'Producción y Lotes',
    icon:      ChefHat,
    isRoadmap: false,
  },
];

export const ROL_LABELS = {
  admin:    'Administrador',
  operador: 'Operador',
  visor:    'Visor',
};
/* [END OF MODIFICATION]: constants.js — extraído sin cambios de valores */