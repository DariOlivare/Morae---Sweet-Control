/* [FILE]: src/features/almacen/index.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno
*/
/**
 * @module features/almacen
 * @description Barrel export del feature de almacén de insumos.
 * Importar siempre desde '@/features/almacen', nunca desde sub-rutas.
 *
 * @example
 * import { useInsumos, useInsumoForm, CATEGORIAS } from '@/features/almacen';
 */
export { useInsumos }             from './hooks/useInsumos';
export { useInsumoForm }          from './hooks/useInsumoForm';
export { InsumoCard }             from './components/InsumoCard';
export { InsumoDrawer }           from './components/InsumoDrawer';
export { HistorialModal }         from './components/HistorialModal';
export { RevisionModal }          from './components/RevisionModal';
export {
  DIAS_ALERTA_INACTIVIDAD,
  CATEGORIAS,
  UNIDADES_MEDIDA,
  ICONOS_CINTA,
  ICONO_CATEGORIA_MAP,
  FORM_INICIAL,
  SIMILITUD_TYPO_THRESHOLD,
} from './constants';
/* [END OF MODIFICATION]: Barrel export de almacén */