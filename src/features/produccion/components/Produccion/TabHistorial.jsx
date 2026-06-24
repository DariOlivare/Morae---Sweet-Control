/* [FILE]: src/features/produccion/components/Produccion/TabHistorial.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de Produccion.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
import TablaHistorialLotes from './TablaHistorialLotes';

export default function TabHistorial({ lotesHistorial, cargando }) {
  return (
    <section className="px-6 pb-20 sm:px-10 lg:px-14">
      <TablaHistorialLotes lotes={lotesHistorial} cargando={cargando} />
    </section>
  );
}
/* [END OF MODIFICATION]: TabHistorial.jsx — extraído sin cambios de lógica */
