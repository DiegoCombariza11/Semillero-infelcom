/**
 * ══ CAPA DE MOVIMIENTO HUD ═════════════════════════════════════════════════
 * Efectos "codex sci-fi" de las páginas públicas: scroll suave (Lenis),
 * rejillas HUD con parallax, revelado de líneas con SplitText, texto que se
 * "decodifica" (Scramble), cinta marquee y tarjetas con inclinación 3D.
 * Se carga como chunk lazy (ver animations/index.ts). Todo lo que se crea
 * vive dentro de un gsap.context y se deshace con destroyHudMotion().
 * ═══════════════════════════════════════════════════════════════════════════
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin);

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = (): boolean => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const SCRAMBLE_CHARS = '01<>/\\|_#*';

interface HudState {
  ctx: gsap.Context;
  aborter: AbortController;
  lenis: Lenis | null;
  layers: HTMLElement[];
  ticker: ((time: number) => void) | null;
}

let state: HudState | null = null;

/* Capa decorativa inyectada en cada sección [data-hud] */
const buildHudLayer = (section: HTMLElement, index: number, signal: AbortSignal): HTMLElement => {
  const layer = document.createElement('div');
  // Variante clara (#nosotros): la rejilla usa tintes oscuros en vez de cian.
  layer.className = `hud-layer${section.dataset.hudVariant === 'light' ? ' hud-layer--light' : ''}`;
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <div class="hud-grid"></div>
    <span class="hud-corner hud-corner-tl"></span>
    <span class="hud-corner hud-corner-tr"></span>
    <span class="hud-corner hud-corner-bl"></span>
    <span class="hud-corner hud-corner-br"></span>
    <div class="hud-readout">
      <span>SEC.${String(index + 1).padStart(2, '0')} // ${section.dataset.hud ?? 'SECCIÓN'}</span>
      <span class="hud-readout-coords">X 0.000 · Y 0.000</span>
    </div>`;
  const anchor = section.querySelector(':scope > .container, :scope > .hero-container, :scope > .hero-diagonal-container');
  section.insertBefore(layer, anchor ?? section.firstChild);

  const grid = layer.querySelector<HTMLElement>('.hud-grid')!;
  const coords = layer.querySelector<HTMLElement>('.hud-readout-coords')!;

  if (finePointer()) {
    const qx = gsap.quickTo(grid, 'x', { duration: 0.8, ease: 'power3' });
    const qy = gsap.quickTo(grid, 'y', { duration: 0.8, ease: 'power3' });
    let raf = 0;
    section.addEventListener('pointermove', event => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = section.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / Math.max(rect.width, 1);
        const relY = (event.clientY - rect.top) / Math.max(rect.height, 1);
        qx((relX - 0.5) * 28); // ±14px
        qy((relY - 0.5) * 28);
        coords.textContent = `X ${relX.toFixed(3)} · Y ${relY.toFixed(3)}`;
      });
    }, { signal });
  }

  // Parallax suave al hacer scroll
  gsap.fromTo(grid, { yPercent: -4 }, {
    yPercent: 4,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
  });

  return layer;
};

/* Ancla interna: desplazamiento suave con Lenis compensando el header */
const handleHashLinks = (lenis: Lenis, signal: AbortSignal): void => {
  document.addEventListener('click', event => {
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!anchor || !anchor.hash) return;
    const url = new URL(anchor.href, location.href);
    if (url.pathname !== location.pathname) return;
    const target = document.querySelector<HTMLElement>(url.hash);
    if (!target) return;
    event.preventDefault();
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 78;
    lenis.scrollTo(target, { offset: -headerH });
    history.replaceState(null, '', url.hash);
  }, { signal });
};

/* Etiqueta que se "decodifica" con ScrambleText */
const scramble = (el: HTMLElement, original: string, lockWidth = false): void => {
  // El ancho se congela justo al empezar (ya con las fuentes cargadas) y se libera al terminar,
  // para que los caracteres aleatorios no empujen el layout.
  if (lockWidth && !el.style.inlineSize) el.style.inlineSize = `${el.getBoundingClientRect().width}px`;
  gsap.to(el, {
    duration: 0.6,
    scrambleText: { text: original, chars: SCRAMBLE_CHARS, speed: 0.8, revealDelay: 0.1 },
    overwrite: true,
    onComplete: () => { if (lockWidth) el.style.inlineSize = ''; }
  });
};

const initScrambleHover = (signal: AbortSignal): void => {
  const targets = document.querySelectorAll<HTMLElement>('.nav-links a, .btn, .btn-acceso, .catalog-card-link');
  targets.forEach(target => {
    const label = target.querySelector<HTMLElement>('.scramble-label') ?? target;
    const original = label.textContent ?? '';
    if (!original.trim()) return;
    if (!target.getAttribute('aria-label')) target.setAttribute('aria-label', original.trim());
    target.addEventListener('pointerenter', () => scramble(label, original, true), { signal });
  });
};

/* Eyebrows de los encabezados: entrada con decodificación al entrar en vista */
const initEyebrowDecode = (ctx: gsap.Context): void => {
  ctx.add(() => {
    document.querySelectorAll<HTMLElement>('.section-head .eyebrow, .hero-carousel-content .eyebrow, .hero .eyebrow').forEach(el => {
      const original = el.textContent ?? '';
      if (!original.trim()) return;
      const isHero = !!el.closest('.hero-carousel-content, .hero');
      if (isHero) {
        gsap.delayedCall(0.1, () => scramble(el, original));
      } else {
        ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => scramble(el, original) });
      }
    });
  });
};

/* Revelado enmascarado de titulares y párrafos principales con SplitText */
const initLineReveals = (page: 'home' | 'detail', ctx: gsap.Context): void => {
  const selectors = page === 'home'
    ? '.hero-carousel-content h1, .hero-lead, .section-head h2, .section-head .lead'
    : '.hero-title, .section-title';
  document.fonts.ready.then(() => {
    ctx.add(() => {
      document.querySelectorAll<HTMLElement>(selectors).forEach(el => {
        const isHero = !!el.closest('.hero-carousel-content, .hero');
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          linesClass: 'split-line',
          onSplit: self => gsap.from(self.lines, {
            yPercent: 105,
            duration: 0.9,
            ease: 'expo.out',
            stagger: 0.09,
            ...(isHero
              ? { delay: el.classList.contains('hero-lead') ? 0.55 : 0.3 }
              : { scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
          })
        });
      });
      // Botones del hero: aparición escalonada al final de la intro
      const actions = document.querySelectorAll('.hero-actions > *');
      if (actions.length) {
        gsap.from(actions, { opacity: 0, y: 16, duration: 0.6, ease: 'power2.out', stagger: 0.08, delay: 0.85 });
      }
    });
    ScrollTrigger.refresh();
  });
};

/* Marquee: desplazamiento infinito, se frena al pasar el puntero */
const initMarquee = (signal: AbortSignal): void => {
  const marquee = document.querySelector<HTMLElement>('.hud-marquee');
  const track = marquee?.querySelector<HTMLElement>('.hud-marquee-track');
  if (!marquee || !track) return;
  const tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 32, repeat: -1 });
  if (finePointer()) {
    marquee.addEventListener('pointerenter', () => gsap.to(tween, { timeScale: 0.15, duration: 0.6 }), { signal });
    marquee.addEventListener('pointerleave', () => gsap.to(tween, { timeScale: 1, duration: 0.6 }), { signal });
  }
  // Solo gasta CPU cuando la cinta está en pantalla
  ScrollTrigger.create({
    trigger: marquee,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: self => { self.isActive ? tween.play() : tween.pause(); }
  });
};

/* Inclinación 3D + brillo que sigue al puntero, delegado en el contenedor
   (las tarjetas del catálogo y de investigadores se re-renderizan al cargar). */
const initTilt = (signal: AbortSignal): void => {
  [['#api-projects', '.catalog-card'], ['#members', '.member-card'], ['.about-cards', '.feature-card']]
    .forEach(([gridSel, cardSel]) => attachTilt(gridSel, cardSel, signal));
};

const attachTilt = (gridSelector: string, cardSelector: string, signal: AbortSignal): void => {
  const grid = document.querySelector<HTMLElement>(gridSelector);
  if (!grid || !finePointer()) return;
  grid.classList.add('has-tilt');
  signal.addEventListener('abort', () => grid.classList.remove('has-tilt'), { once: true });

  const quick: { rx?: gsap.QuickToFunc; ry?: gsap.QuickToFunc; card?: HTMLElement } = {};
  grid.addEventListener('pointermove', event => {
    const card = (event.target as HTMLElement).closest<HTMLElement>(cardSelector);
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--mx', `${relX * 100}%`);
    card.style.setProperty('--my', `${relY * 100}%`);
    if (quick.card !== card) {
      quick.rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power2' });
      quick.ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power2' });
      quick.card = card;
    }
    gsap.set(card, { transformPerspective: 900 });
    quick.ry!((relX - 0.5) * 12); // ±6deg
    quick.rx!(-(relY - 0.5) * 12);
  }, { signal });

  grid.addEventListener('pointerleave', event => {
    const card = (event.target as HTMLElement).closest<HTMLElement>(cardSelector);
    if (card) gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3' });
  }, { signal, capture: true });
};

export const initHudMotion = (opts: { page: 'home' | 'detail' }): void => {
  destroyHudMotion(); // idempotente: nunca dos contextos vivos
  if (reducedMotion()) return; // solo visuales estáticos

  const aborter = new AbortController();
  const signal = aborter.signal;
  const layers: HTMLElement[] = [];
  let lenis: Lenis | null = null;
  let ticker: ((time: number) => void) | null = null;

  const ctx = gsap.context(() => {
    // a) Scroll suave
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    ticker = (time: number) => lenis!.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);
    handleHashLinks(lenis, signal);

    // b) Capas HUD con parallax
    document.querySelectorAll<HTMLElement>('[data-hud]').forEach((section, i) => {
      layers.push(buildHudLayer(section, i, signal));
    });

    // c) Decodificación al pasar el puntero
    initScrambleHover(signal);

    // e) Marquee (solo en home, la función ya valida su existencia)
    initMarquee(signal);

    // f) Inclinación de tarjetas del catálogo
    initTilt(signal);

    // g) Órbita decorativa de #nosotros: se dibuja al entrar y el arco gira
    const orbit = document.querySelector<SVGElement>('.hud-orbit');
    if (orbit) {
      const strokes = orbit.querySelectorAll<SVGElement>('[data-draw]');
      ScrollTrigger.create({
        trigger: orbit,
        start: 'top 88%',
        once: true,
        onEnter: () => gsap.fromTo(strokes, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, ease: 'power2.inOut', stagger: 0.12 })
      });
      const arc = orbit.querySelector('.hud-orbit-arc');
      if (arc) {
        const spin = gsap.to(arc, { rotation: 360, duration: 24, repeat: -1, ease: 'none', svgOrigin: '110 110' });
        ScrollTrigger.create({
          trigger: orbit, start: 'top bottom', end: 'bottom top',
          onToggle: self => { self.isActive ? spin.play() : spin.pause(); }
        });
      }
    }
  });

  // Estos se registran con ctx.add una vez que el contexto ya existe:
  // SplitText espera a document.fonts.ready (asíncrono).
  initEyebrowDecode(ctx);
  initLineReveals(opts.page, ctx);

  state = { ctx, aborter, lenis, layers, ticker };
  document.documentElement.classList.add('hud-on');
};

export const destroyHudMotion = (): void => {
  if (!state) return;
  state.aborter.abort();
  state.ctx.revert(); // revierte SplitText, mata ScrollTriggers y tweens
  state.lenis?.destroy();
  if (state.ticker) gsap.ticker.remove(state.ticker);
  state.layers.forEach(layer => layer.remove());
  document.documentElement.classList.remove('hud-on');
  state = null;
};

/* Entrada escalonada de tarjetas renderizadas en diferido (p. ej. #members).
   Solo se ocultan con gsap.from al animar: si este módulo no carga, jamás quedan ocultas. */
export const animateBatchMotion = (selector: string): void => {
  if (!state || reducedMotion()) return;
  state.ctx.add(() => {
    ScrollTrigger.batch(selector, {
      start: 'top 90%',
      once: true,
      onEnter: batch => gsap.from(batch, { y: 24, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08 })
    });
    ScrollTrigger.refresh();
  });
};

export const refreshHudMotion = (): void => {
  if (!state) return;
  ScrollTrigger.refresh();
};

/* Congela/reanuda Lenis (p. ej. con el lightbox abierto): nativo de Lenis,
   así la rueda no mueve la página detrás del diálogo. */
export const setScrollLockedMotion = (locked: boolean): void => {
  if (!state?.lenis) return;
  if (locked) state.lenis.stop(); else state.lenis.start();
};
