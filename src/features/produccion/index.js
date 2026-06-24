/* [FILE]: src/features/produccion/index.js
   [ROLE_STATE]: Frontend Architect
   [SKILL_ACTIVO]: Ninguno — barrel export
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Punto de entrada único del feature produccion.
 *    Importar siempre desde '@/features/produccion'.
 * ------------------------------------------------------------
 */

// Constantes
export * from './constants';

// Service (expuesto para consumo directo si se necesita en el orquestador)
export * from './services/produccionService';

// Hooks
export { default as SelectorReceta }        from './components/Calculadora/SelectorReceta';
export { default as SelectorCantidad }      from './components/Calculadora/SelectorCantidad';
export { default as PanelModoGanancia }     from './components/Calculadora/PanelModoGanancia';
export { default as ResumenCostos }         from './components/Calculadora/ResumenCostos';
export { default as ModalSimulacion }       from './components/Calculadora/ModalSimulacion';
export { default as ModalConfirmarLote }    from './components/Calculadora/ModalConfirmarLote';
export { default as HistorialSimulaciones } from './components/Calculadora/HistorialSimulaciones';
export { default as MetricasHeader }        from './components/Produccion/MetricasHeader';
export { default as FiltrosProduccion }     from './components/Produccion/FiltrosProduccion';
export { default as LoteCard }              from './components/Produccion/LoteCard';
export { default as ModalRegistrarVenta }   from './components/Produccion/ModalRegistrarVenta';
export { default as ModalDetallesLote }     from './components/Produccion/ModalDetallesLote';
export { default as ModalResolverVencido }  from './components/Produccion/ModalResolverVencido';

/* [END OF MODIFICATION]: Barrel export completo de features/produccion.
   Componentes se agregarán en S4 y S5. */