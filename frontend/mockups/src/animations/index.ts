/**
 * Fachada del módulo de animación HUD.
 * NO importa gsap de forma estática: gsap/lenis viajan en un chunk "lazy"
 * que solo se descarga cuando una página pública pide los efectos.
 * El contador de generación evita que un init tardío (import dinámico que
 * se resuelve después de navegar a otra ruta) reactive los efectos.
 */
type HudModule = typeof import('./hudMotion');

let generation = 0;
let loaded: HudModule | null = null;

export const startHud = (opts: { page: 'home' | 'detail' }): void => {
  const gen = ++generation;
  void import('./hudMotion').then(mod => {
    loaded = mod;
    if (gen === generation) mod.initHudMotion(opts);
  });
};

// Solo destruye si el módulo ya se descargó: Login/Admin nunca piden el chunk.
export const stopHud = (): void => {
  generation++;
  loaded?.destroyHudMotion();
};

export const refreshHud = (): void => {
  loaded?.refreshHudMotion();
};

export const animateBatch = (selector: string): void => {
  loaded?.animateBatchMotion(selector);
};

// Bloqueo de scroll del lightbox: no hace nada si el chunk no está cargado.
export const setScrollLocked = (locked: boolean): void => {
  loaded?.setScrollLockedMotion(locked);
};
