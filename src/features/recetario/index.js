/* [FILE]: src/features/recetario/index.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module features/recetario
 * @description Barrel export del feature de recetario.
 * Importar siempre desde '@/features/recetario', nunca sub-rutas.
 */
export { useRecetas }      from './hooks/useRecetas';
export { useRecetaWizard } from './hooks/useRecetaWizard';
export { useSimulador }    from './hooks/useSimulador';
export { RecetaCard }      from './components/RecetaCard';
export { WizardDrawer }    from './components/WizardDrawer';
export { SimularModal }    from './components/SimularModal';
export {
  BORRADOR_KEY,
  CATEGORIAS_RECETA,
  ICONOS_RECETAS,
  PRESENTACIONES,
  COLORES_ACENTO,
  FORM_INICIAL,
} from './constants';
/* [END OF MODIFICATION]: index-recetario.js — agrega COLORES_ACENTO, usado ahora por el feature analisis */