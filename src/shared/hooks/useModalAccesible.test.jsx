/* [FILE]: src/shared/hooks/useModalAccesible.test.jsx
   [ROLE_STATE]: /FRONTEND
   [SKILL_ACTIVO]: BugFix — renombrado de .test.js a .test.jsx (Vite/oxc no parsea JSX en archivos .js)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * ✨ NOTA FRONTEND: Primer test del proyecto que renderiza JSX inline
 *    (todos los anteriores usan renderHook o funciones puras, sin
 *    necesidad de sintaxis JSX en el propio archivo de test). Vite
 *    con el transform oxc solo habilita el parser de JSX para
 *    extensión .jsx/.tsx, no .js — de ahí el error
 *    "[PARSE_ERROR] Unexpected JSX expression" al intentar correrlo
 *    como .test.js. Renombrado a .test.jsx, contenido sin cambios.
 * ------------------------------------------------------------
 */
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { useModalAccesible } from './useModalAccesible';

function ModalDePrueba({ isOpen, onClose }) {
  const { containerRef, titleId } = useModalAccesible(isOpen, onClose);
  if (!isOpen) return null;
  return (
    <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <h2 id={titleId}>Título de prueba</h2>
      <button>Primero</button>
      <button>Segundo</button>
    </div>
  );
}

function ArnesDePrueba() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setIsOpen(true)}>Abrir modal</button>
      <ModalDePrueba isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}

describe('useModalAccesible', () => {
  it('mueve el foco al primer elemento enfocable al abrir', () => {
    render(<ArnesDePrueba />);
    fireEvent.click(screen.getByText('Abrir modal'));
    expect(screen.getByText('Primero')).toHaveFocus();
  });

  it('Escape invoca onClose', () => {
    const onClose = vi.fn();
    function Wrapper() {
      return <ModalDePrueba isOpen={true} onClose={onClose} />;
    }
    render(<Wrapper />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Tab en el último elemento vuelve cíclicamente al primero', () => {
    render(<ArnesDePrueba />);
    fireEvent.click(screen.getByText('Abrir modal'));

    const segundo = screen.getByText('Segundo');
    segundo.focus();
    fireEvent.keyDown(document, { key: 'Tab' });

    expect(screen.getByText('Primero')).toHaveFocus();
  });

  it('Shift+Tab en el primer elemento va cíclicamente al último', () => {
    render(<ArnesDePrueba />);
    fireEvent.click(screen.getByText('Abrir modal'));

    expect(screen.getByText('Primero')).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });

    expect(screen.getByText('Segundo')).toHaveFocus();
  });

  it('al cerrar, devuelve el foco al botón que abrió el modal', () => {
    render(<ArnesDePrueba />);
    const botonAbrir = screen.getByText('Abrir modal');

    // fireEvent.click no replica el foco automático que un click real
    // de navegador sí produce sobre un <button> — se fuerza aquí para
    // que el test represente fielmente el escenario real (usuario hace
    // click físico → el botón queda enfocado → se abre el modal).
    botonAbrir.focus();
    
    fireEvent.click(botonAbrir);
    expect(screen.getByText('Primero')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(botonAbrir).toHaveFocus();
  });
});
/* [END OF MODIFICATION]: useModalAccesible.test.jsx — mismo contenido
   del test anterior, solo corregida la extensión de archivo. También
   corregí un detalle menor que tenía el original: usaba
   require('react').useState dentro del componente (mezcla de
   require/import, funciona pero no es el estilo del proyecto) — ahora
   useState se importa arriba de forma normal, igual que el resto del
   código base. */