/* [FILE]: src/features/almacen/components/CamposBaseInsumo.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: CodeReview — extracción de InsumoDrawer.jsx (DT-MODULARIZACIÓN), sin cambio de lógica
*/
/**
 * @module almacen/components/CamposBaseInsumo
 * @description Campos de identidad del insumo: nombre, categoría y
 * unidad de medida. Agrupados porque conceptualmente son "qué es este
 * insumo", a diferencia de BloqueCantidadCosto (cuánto y cuánto cuesta).
 *
 * @param {object}   props
 * @param {object}   props.form
 * @param {Function} props.onInputChange
 * @param {Array<string>} props.categorias
 * @param {Array<{value: string, label: string}>} props.unidadesMedida
 */
import { ListaSugerenciasInsumo } from './ListaSugerenciasInsumo';

export function CamposBaseInsumo({ form, onInputChange, categorias, unidadesMedida, sugerenciasFiltradas = [], onSeleccionarSugerencia }) {
   return (
     <>
       {/* Nombre */}
       <div>
         <label className="eyebrow-morae block mb-2" htmlFor="drawer-nombre">
           Nombre del insumo
         </label>
         <input
           id="drawer-nombre"
           type="text"
           name="nombre"
           required
           maxLength={80}
           autoComplete="off"
           autoCorrect="off"
           spellCheck="false"
           value={form.nombre}
           onChange={onInputChange}
           placeholder="Ej. Leche Condensada Premium"
           className="input-morae-box"
         />
          {onSeleccionarSugerencia && (
            <ListaSugerenciasInsumo
              sugerencias={sugerenciasFiltradas}
              onSeleccionar={onSeleccionarSugerencia}
            />
          )}
       </div>

      {/* Categoría + Unidad */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="eyebrow-morae block mb-2" htmlFor="drawer-categoria">
            Categoría
          </label>
          <select
            id="drawer-categoria"
            name="categoria"
            value={form.categoria}
            onChange={onInputChange}
            className="input-morae-box"
          >
            {categorias.filter(c => c !== 'Todos').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="eyebrow-morae block mb-2" htmlFor="drawer-unidad">
            Unidad de medida
          </label>
          <select
            id="drawer-unidad"
            name="unidad_medida"
            value={form.unidad_medida}
            onChange={onInputChange}
            className="input-morae-box"
          >
            {unidadesMedida.map(u => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
/* [END OF MODIFICATION]: CamposBaseInsumo.jsx — extraído sin cambios de lógica */
