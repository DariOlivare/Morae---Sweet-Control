/* [FILE]: src/features/recetario/components/KpisRecetario.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — agrega prop `loading` (mismo patrón que KpisAlmacen)
*/
export function KpisRecetario({ totalRecetas, recetasProducibles, costoPromedio, loading = false }) {
  const kpis = [
    { label: 'Recetas en carta',     valor: totalRecetas, destacado: true },
    { label: 'Producibles ahora',    valor: `${recetasProducibles} / ${totalRecetas}` },
    { label: 'Costo prom. unitario', valor: `$${costoPromedio.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
  ];

  if (loading) {
    return (
      <section className="morae-enter morae-enter-delay-1 grid grid-cols-1 gap-8 px-6 pb-10 pt-2 sm:grid-cols-3 sm:px-10 lg:px-14">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="py-2 pl-6 animate-pulse" style={{ borderLeft: '2px solid var(--morae-border-soft)' }}>
            <div className="h-3 rounded w-28 mb-3" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
            <div className="h-10 rounded w-20" style={{ backgroundColor: 'var(--morae-border-soft)' }} />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section
      className="morae-enter morae-enter-delay-1 grid grid-cols-1 gap-8 px-6 pb-10 pt-2 sm:grid-cols-3 sm:px-10 lg:px-14"
      aria-label="Resumen de recetas"
    >
      {kpis.map(kpi => (
        <div
          key={kpi.label}
          className="relative py-2 pl-6 transition-all"
          style={{ borderLeft: kpi.destacado ? '2px solid var(--morae-terracota)' : '2px solid var(--morae-border)' }}
          onMouseEnter={e => e.currentTarget.style.borderLeftColor = 'var(--morae-terracota)'}
          onMouseLeave={e => e.currentTarget.style.borderLeftColor = kpi.destacado ? 'var(--morae-terracota)' : 'var(--morae-border)'}
        >
          <p className="data-label-morae mb-1">{kpi.label}</p>
          <p className="font-playfair text-4xl sm:text-5xl" style={{ color: 'var(--morae-espresso)' }}>
            {kpi.valor}
          </p>
        </div>
      ))}
    </section>
  );
}
/* [END OF MODIFICATION]: KpisRecetario.jsx — agrega skeleton de
   loading, mismo patrón exacto que KpisAlmacen.jsx. Resto del
   componente sin cambios. */