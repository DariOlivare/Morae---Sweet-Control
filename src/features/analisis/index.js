/* [FILE]: src/features/analisis/index.js
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — barrel export final del feature
*/
export { useAnalisisEjecutivo } from './hooks/useAnalisisEjecutivo';
export { useInsightIA }          from './hooks/useInsightIA';
export { SelectorRangoFechas }   from './components/SelectorRangoFechas';
export { FiltroCategoria }       from './components/FiltroCategoria';
export { SelectorVistaGrafico }  from './components/SelectorVistaGrafico';
export { KpisFinancieros }       from './components/KpisFinancieros';
export { GraficoTendencia }      from './components/GraficoTendencia';
export { MixCategoria }          from './components/MixCategoria';
export { TopRecetasCard }        from './components/TopRecetasCard';
export { AlertasInventarioCard } from './components/AlertasInventarioCard';
export { DeltaBadge }            from './components/DeltaBadge';
export { ExportarAnalisisButton } from './components/ExportarAnalisisButton';
export { InsightIAButton }        from './components/InsightIAButton';
export { InsightIAPanel }         from './components/InsightIAPanel';
export { RANGO_PRESETS, RANGO_DEFAULT, VISTAS_GRAFICO, VISTA_GRAFICO_DEFAULT } from './constants';
/* [END OF MODIFICATION]: barrel export — agrega SelectorVistaGrafico/ExportarAnalisisButton/InsightIA/useInsightIA */