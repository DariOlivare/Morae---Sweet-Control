/* [FILE]: src/features/recetario/components/ModalRecortarImagen.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: Fix Rules of Hooks — return condicional movido post-hooks
*/
import { useState, useRef, useCallback } from 'react';
import { useModalAccesible } from '@/shared/hooks/useModalAccesible';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

export function ModalRecortarImagen({ src, onConfirmar, onCancelar }) {
  const imgRef                            = useRef(null);
  const [crop,          setCrop]          = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  // useModalAccesible usa `!!src` como isOpen — este modal no recibe
  // un booleano isOpen, se abre/cierra según si src tiene valor.
  const { containerRef, titleId } = useModalAccesible(!!src, onCancelar);

  const onImageLoad = useCallback((e) => {
    const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
    const cropInicial = centerCrop(
      makeAspectCrop({ unit: '%', width: 90 }, 4 / 3, width, height),
      width, height
    );
    setCrop(cropInicial);
  }, []);

  const handleConfirmar = useCallback(() => {
    if (!completedCrop || !imgRef.current) return;

    const image  = imgRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth  / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width  = 800;
    canvas.height = 600;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(
      image,
      completedCrop.x      * scaleX,
      completedCrop.y      * scaleY,
      completedCrop.width  * scaleX,
      completedCrop.height * scaleY,
      0, 0, 800, 600
    );

    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'portada.jpg', { type: 'image/jpeg' });
      onConfirmar(file);
    }, 'image/jpeg', 0.90);
  }, [completedCrop, onConfirmar]);

  // ── Return condicional SIEMPRE después de todos los hooks ────────
  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(42,27,20,0.50)' }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="card-morae w-full max-w-lg morae-scale-up flex flex-col"
        style={{ maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--morae-border-soft)' }}
        >
          <div>
            <p className="eyebrow-morae mb-0.5">Recortar imagen</p>
            <p className="text-xs" style={{ color: 'var(--morae-text-muted)' }}>
              Arrastra el recuadro para elegir qué parte mostrar
            </p>
          </div>
          <button
            type="button"
            onClick={onCancelar}
            className="btn-morae-ghost p-2"
            aria-label="Cancelar"
          >✕</button>
        </div>

        {/* Área de recorte */}
        <div
          className="flex-1 overflow-auto flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--morae-ivory)' }}
        >
          <ReactCrop
            crop={crop}
            onChange={c => setCrop(c)}
            onComplete={c => setCompletedCrop(c)}
            aspect={4 / 3}
            minWidth={80}
          >
            <img
              ref={imgRef}
              src={src}
              alt="Vista previa"
              onLoad={onImageLoad}
              style={{ maxHeight: '55vh', maxWidth: '100%', display: 'block' }}
            />
          </ReactCrop>
        </div>

        {/* Nota */}
        <p
          className="text-center text-xs px-5 py-2 shrink-0"
          style={{
            color:           'var(--morae-text-muted)',
            borderTop:       '1px solid var(--morae-border-soft)',
            backgroundColor: 'var(--morae-ivory)',
          }}
        >
          Proporción fija 4:3 · La imagen se guardará a 800×600 px
        </p>

        {/* Footer */}
        <div
          className="flex gap-3 px-5 py-4 shrink-0"
          style={{ borderTop: '1px solid var(--morae-border-soft)' }}
        >
          <button
            type="button"
            onClick={onCancelar}
            className="btn-morae-ghost flex-1 justify-center"
            style={{ border: '1px solid var(--morae-border)' }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmar}
            disabled={!completedCrop}
            className="btn-morae flex-1 justify-center"
          >
            Usar este recorte
          </button>
        </div>
      </div>
    </div>
  );
}
/* [END OF MODIFICATION]: Fix Rules of Hooks — todos los hooks declarados
   antes del return condicional. El if (!src) return null se movió al
   final de los hooks, antes del JSX. */