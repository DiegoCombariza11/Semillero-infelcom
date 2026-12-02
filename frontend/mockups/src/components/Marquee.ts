/**
 * ══ CINTA DEL MARQUEE ═════════════════════════════════════════════════════
 * Textos de la cinta animada bajo el hero: para agregar, quitar o reordenar
 * temas solo hay que editar este arreglo. Cada elemento se repite dos veces en
 * el DOM para que el bucle infinito sea continuo; el movimiento lo aplica
 * animations/hudMotion (con movimiento reducido queda estática).
 * ═════════════════════════════════════════════════════════════════════════
 */
export const MARQUEE_ITEMS = [
  'REALIDAD VIRTUAL',
  'REALIDAD AUMENTADA',
  'REALIDAD MIXTA',
  'INFELCOM UPTC',
  'SIMULACIÓN 3D',
  'EXTENDED REALITY',
  'SEMILLERO VR/XR'
];

export const Marquee = (): string => {
  const group = MARQUEE_ITEMS
    .map(item => `<span class="hud-marquee-item">${item}</span><span class="hud-marquee-star">✦</span>`)
    .join('');
  return `
  <div class="hud-marquee" aria-hidden="true">
    <div class="hud-marquee-track">${group}${group}</div>
  </div>`;
};
