/* [FILE]: src/features/produccion/components/Produccion/TabHistorial.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — DT-PAGINACION-PRODUCCION: agrega PaginacionMorae
*/
import TablaHistorialLotes from './TablaHistorialLotes';
import { PaginacionMorae } from '@/shared/components/PaginacionMorae';
import { TAMANO_PAGINA_LOTES } from '../../constants';

export default function TabHistorial({ lotesHistorial, cargando, pagina, total, onCambiarPagina }) {
  return (
    <section className="px-6 pb-20 sm:px-10 lg:px-14">
      <TablaHistorialLotes lotes={lotesHistorial} cargando={cargando} />
      <PaginacionMorae
        pagina={pagina}
        tamanoPagina={TAMANO_PAGINA_LOTES}
        total={total}
        onCambiarPagina={onCambiarPagina}
        loading={cargando}
      />
    </section>
  );
}
/* [END OF MODIFICATION]: TabHistorial.jsx — agrega <PaginacionMorae>
   debajo de la tabla. */