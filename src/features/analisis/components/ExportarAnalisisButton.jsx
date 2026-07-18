/* [FILE]: src/features/analisis/components/ExportarAnalisisButton.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Ninguno — nuevo componente, mismo patrón de botón "Imprimir" de ResumenCostos.jsx
*/
import { useState } from 'react';
import { Download } from 'lucide-react';
import { useToast } from '@/shared/components/Toast';
import { generarPDFAnalisisEjecutivo, descargarPDF, sanitizarNombreArchivo } from '../services/analisisPdfService';

export function ExportarAnalisisButton({ datos, rangoTexto }) {
  const { toast } = useToast();
  const [exportando, setExportando] = useState(false);

  const handleExportar = async () => {
    if (!datos) return;
    setExportando(true);
    try {
      const bytes = await generarPDFAnalisisEjecutivo(datos, rangoTexto);
      descargarPDF(bytes, `${sanitizarNombreArchivo('Analisis Ejecutivo')} - ${rangoTexto}`);
      toast.success('PDF generado.');
    } catch (err) {
      toast.error(err.message || 'Error al generar el PDF.');
    } finally {
      setExportando(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExportar}
      disabled={!datos || exportando}
      className="btn-morae-ghost flex items-center gap-1.5 text-xs disabled:opacity-40"
      style={{ border: '1px solid var(--morae-border)' }}
    >
      <Download size={13} strokeWidth={1.8} />
      {exportando ? 'Generando...' : 'Exportar'}
    </button>
  );
}
/* [END OF MODIFICATION]: ExportarAnalisisButton.jsx — nuevo componente */