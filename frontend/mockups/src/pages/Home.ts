import { Header, initHeader } from '../components/Header'
import { Footer } from '../components/Footer'
import { DevelopmentTeam } from '../components/DevelopmentTeam'
import { HeroCarousel, initHeroCarousel } from '../components/HeroCarousel'
import { Marquee } from '../components/Marquee'
import { initReveal } from '../components/reveal'
import { icon } from '../components/icons'
import { startHud, refreshHud, animateBatch } from '../animations'
import { listCatalog, listMembers, listProjects, type ApiProject, type CatalogItem, type PublicMember } from '../api'
import { DEVELOPMENT_STATUS, MEMBER_LINK_TYPE, PLACEHOLDER_COVER, escapeHtml, safeUrl } from '../utils'

const VINCULACION = MEMBER_LINK_TYPE;

/**
 * Cifras de la tarjeta de estadísticas del Home, en el orden en que se muestran.
 * Los valores llegan en vivo desde la API (proyectos, investigadores) y desde la
 * lista PUBLICATIONS; para fijar un número manual basta con agregar `value` a la
 * entrada correspondiente.
 */
const STATS: { key: string; label: string; value?: number }[] = [
  { key: 'proyectos', label: 'proyectos publicados' },
  { key: 'finalizados', label: 'experiencias finalizadas' },
  { key: 'dispositivos', label: 'dispositivos soportados' },
  { key: 'investigadores', label: 'investigadores' },
  { key: 'publicaciones', label: 'publicaciones' }
];

const PUBLICATIONS = [
  {
    title: 'Evaluación de la usabilidad en entornos VR para medicina',
    venue: 'Revista Colombiana de Computación, 2025.',
    authors: 'Carlos Pérez, Laura Gómez.',
    linkText: 'Leer Artículo (PDF)',
    href: '#'
  },
  {
    title: 'Impacto de la Realidad Aumentada en recorridos de Museos Universitarios',
    venue: 'Congreso Internacional INFELCOM, 2024.',
    authors: 'Equipo VR/XR.',
    linkText: 'Ver Memoria del Evento',
    href: '#'
  }
];

export const projectCard = (project: ApiProject, index = 0): string => `
  <a href="/proyecto?slug=${encodeURIComponent(project.slug)}" data-link class="catalog-card">
    <div class="catalog-card-media">
      <img src="${escapeHtml(safeUrl(project.imagenPortadaUrl) || PLACEHOLDER_COVER)}" alt="${escapeHtml(project.titulo)}" loading="lazy" />
      ${project.destacado ? '<span class="catalog-card-flag">Destacado</span>' : ''}
    </div>
    <div class="catalog-card-body">
      <span class="catalog-card-index">${String(index + 1).padStart(2, '0')} / PROYECTO</span>
      <div class="catalog-card-tags">
        ${project.tiposRealidad.map(tipo => `<span class="tag tag-gold">${escapeHtml(tipo)}</span>`).join('')}
        <span class="tag">${escapeHtml(DEVELOPMENT_STATUS[project.estadoDesarrollo] ?? project.estadoDesarrollo)}</span>
      </div>
      <h3>${escapeHtml(project.titulo)}</h3>
      <p>${escapeHtml(project.resumen ?? '')}</p>
      ${project.dispositivos.length ? `<p class="catalog-card-devices">${escapeHtml([...project.motores, ...project.dispositivos].join(' · '))}</p>` : ''}
      <span class="catalog-card-link"><span class="scramble-label">Ver proyecto</span> ${icon('arrow-right', 16)}</span>
    </div>
  </a>
`;

const options = (items: CatalogItem[]) =>
  items.map(item => `<option value="${item.id}">${escapeHtml(item.nombre)}</option>`).join('');

export const renderHome = (container: HTMLDivElement) => {
  document.title = 'Semillero VR/XR | INFELCOM - UPTC';
  container.innerHTML = `
    ${Header({ overlay: true })}
    <main>
      ${HeroCarousel()}
      ${Marquee()}

      <!-- El semillero en cifras -->
      <section class="stats" aria-label="El semillero en cifras">
        <div class="container">
          <div class="stats-card">
            ${STATS.map(stat => `
              <div class="stat-item">
                <strong class="stat-value" data-stat="${stat.key}">—</strong>
                <span class="stat-label">${stat.label}</span>
              </div>`).join('')}
          </div>
        </div>
      </section>

      <!-- Nosotros -->
      <section id="nosotros" class="section section--light" data-hud="NOSOTROS" data-hud-variant="light">
        <div class="container about-grid">
          <div class="section-head">
            <p class="eyebrow">Nosotros</p>
            <h2>¿Quiénes Somos?</h2>
            <p class="lead">Somos un equipo multidisciplinario de la UPTC, enfocado en investigar, desarrollar y aplicar tecnologías inmersivas. Buscamos resolver problemas del entorno mediante simuladores, experiencias interactivas y visualización 3D avanzada.</p>
            <!-- Órbita decorativa estilo HUD; hudMotion la dibuja al entrar y rota el arco -->
            <svg class="hud-orbit" viewBox="0 0 220 220" width="220" height="220" aria-hidden="true">
              <circle class="hud-orbit-ring" data-draw cx="110" cy="110" r="96" fill="none" stroke="rgb(var(--hud-bg-rgb) / .25)" stroke-width="1" />
              <circle class="hud-orbit-ring" data-draw cx="110" cy="110" r="70" fill="none" stroke="rgb(var(--hud-bg-rgb) / .25)" stroke-width="1" stroke-dasharray="4 6" />
              <circle class="hud-orbit-ring" data-draw cx="110" cy="110" r="44" fill="none" stroke="rgb(var(--hud-bg-rgb) / .25)" stroke-width="1" />
              <g data-draw stroke="rgb(var(--hud-bg-rgb) / .25)" stroke-width="1">
                <line x1="110" y1="6" x2="110" y2="214" />
                <line x1="6" y1="110" x2="214" y2="110" />
              </g>
              <g data-draw stroke="rgb(var(--hud-bg-rgb) / .25)" stroke-width="1">
                ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
                  const rad = a * Math.PI / 180;
                  const x1 = 110 + 96 * Math.cos(rad), y1 = 110 + 96 * Math.sin(rad);
                  const x2 = 110 + 102 * Math.cos(rad), y2 = 110 + 102 * Math.sin(rad);
                  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
                }).join('')}
              </g>
              <g class="hud-orbit-arc">
                <path data-draw d="M 110 40 A 70 70 0 0 1 175 132" fill="none" stroke="var(--hud-cyan)" stroke-width="1.5" />
                <circle cx="175" cy="132" r="3" fill="var(--hud-gold)" />
              </g>
            </svg>
          </div>
          <div class="about-cards" data-reveal-stagger>
            <article class="feature-card">
              <span class="hud-corner hud-corner-tl"></span><span class="hud-corner hud-corner-tr"></span>
              <span class="hud-corner hud-corner-bl"></span><span class="hud-corner hud-corner-br"></span>
              <span class="feature-icon">${icon('target', 22)}</span>
              <div>
                <span class="feature-index">01 // MISIÓN</span>
                <h3>Misión</h3>
                <p>Fomentar la investigación y el desarrollo tecnológico en realidades extendidas dentro de la comunidad universitaria y regional, creando soluciones innovadoras.</p>
              </div>
            </article>
            <article class="feature-card">
              <span class="hud-corner hud-corner-tl"></span><span class="hud-corner hud-corner-tr"></span>
              <span class="hud-corner hud-corner-bl"></span><span class="hud-corner hud-corner-br"></span>
              <span class="feature-icon">${icon('eye', 22)}</span>
              <div>
                <span class="feature-index">02 // VISIÓN</span>
                <h3>Visión</h3>
                <p>Posicionarnos como el referente principal de la UPTC en innovación y desarrollo de proyectos VR/AR/MR, aportando al progreso tecnológico de Colombia.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Catálogo de Proyectos -->
      <section id="catalogo" class="section section--dark" data-hud="PROYECTOS">
        <div class="container">
          <div class="catalog-head">
            <div class="section-head">
              <p class="eyebrow">Proyectos</p>
              <h2>Catálogo de Proyectos</h2>
            </div>
            <form class="filtros" id="catalog-filters" role="search">
              <input type="search" name="q" placeholder="Buscar proyecto..." aria-label="Buscar proyecto" />
              <select name="tipoRealidad" aria-label="Tipo de realidad"><option value="">Todos los tipos</option></select>
              <select name="area" aria-label="Área temática"><option value="">Todas las áreas</option></select>
              <select name="estadoDesarrollo" aria-label="Estado">
                <option value="">Cualquier estado</option>
                ${Object.entries(DEVELOPMENT_STATUS).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
              </select>
            </form>
          </div>

          <div id="api-projects" class="catalog-grid" aria-live="polite" data-reveal>
            ${'<div class="catalog-card catalog-card-skeleton"></div>'.repeat(3)}
          </div>
        </div>
      </section>

      <div class="hud-divider" aria-hidden="true"><span>// 04</span></div>

      <!-- Investigadores -->
      <section id="investigadores" class="section section--dark" data-hud="INVESTIGACIÓN">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Investigación</p>
            <h2>Nuestro Equipo de Investigadores</h2>
          </div>
          <div id="members" class="members-grid"></div>
        </div>
      </section>

      <div class="hud-divider" aria-hidden="true"><span>// 05</span></div>

      ${DevelopmentTeam()}

      <!-- Publicaciones y Transferencia -->
      <section id="publicaciones" class="section section--white">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Publicaciones</p>
            <h2>Publicaciones y Transferencia</h2>
            <p class="lead">Artículos, ponencias y divulgación científica de nuestro semillero.</p>
          </div>
          <div class="publications-list" data-reveal-stagger>
            ${PUBLICATIONS.map(pub => `
            <article class="publication-card">
              <span class="feature-icon">${icon('file-text', 22)}</span>
              <div>
                <h3>${escapeHtml(pub.title)}</h3>
                <p class="publication-meta">${escapeHtml(pub.venue)} <em>Autores: ${escapeHtml(pub.authors)}</em></p>
                <a href="${escapeHtml(safeUrl(pub.href) || '#')}" class="publication-link">${escapeHtml(pub.linkText)} ${icon('arrow-right', 16)}</a>
              </div>
            </article>`).join('')}
          </div>
        </div>
      </section>

      <!-- Contacto -->
      <section id="contacto" class="section section--dark" data-hud="CONTACTO">
        <div class="container contact-grid">
          <div class="section-head">
            <p class="eyebrow">Escríbenos</p>
            <h2>Contacto</h2>
            <p class="lead">¿Tienes dudas o te interesa unirte al semillero de VR/XR? Escríbenos y con gusto te responderemos.</p>
          </div>
          <div class="contact-card" data-reveal>
            <form id="contact-form" class="contact-form">
              <input name="nombre" type="text" placeholder="Nombre completo" required aria-label="Nombre completo" />
              <input name="correo" type="email" placeholder="Correo electrónico institucional" required aria-label="Correo electrónico" />
              <textarea name="mensaje" rows="4" placeholder="Mensaje..." required aria-label="Mensaje"></textarea>
              <button type="submit" class="btn btn-primary"><span class="scramble-label">Enviar Mensaje</span></button>
            </form>
          </div>
        </div>
      </section>
    </main>
    ${Footer()}
  `;

  initHeader();
  initHeroCarousel();
  initCatalog();
  initMembers();
  initContactForm();
  initStats();
  initReveal();
  startHud({ page: 'home' });

  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
};

/* --- Tarjeta de cifras: cuenta ascendente al entrar en vista --- */

const statValues = new Map<string, number>();
let statsVisible = false;
let statsObserver: IntersectionObserver | undefined;

const formatStat = (value: number) => value.toLocaleString('es-CO');

const animateStat = (el: HTMLElement, target: number) => {
  if (el.dataset.done === 'true') return;
  el.dataset.done = 'true';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('requestAnimationFrame' in window)) {
    el.textContent = formatStat(target);
    return;
  }
  const duration = 1200;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
    el.textContent = formatStat(Math.round(target * eased));
    if (t < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const flushStats = () => {
  if (!statsVisible) return;
  statValues.forEach((value, key) => {
    const el = document.querySelector<HTMLElement>(`.stat-value[data-stat="${key}"]`);
    if (el) animateStat(el, value);
  });
};

const setStat = (key: string, value: number) => {
  statValues.set(key, value);
  flushStats();
};

const initStats = () => {
  statsObserver?.disconnect();
  statValues.clear();
  statsVisible = false;

  // Valores estáticos configurados con `value` se muestran de inmediato.
  STATS.forEach(stat => { if (stat.value !== undefined) setStat(stat.key, stat.value); });
  setStat('publicaciones', PUBLICATIONS.length);

  const card = document.querySelector<HTMLElement>('.stats-card');
  if (!card) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    statsVisible = true;
    flushStats();
    return;
  }

  statsObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      statsVisible = true;
      flushStats();
      statsObserver?.disconnect();
    }
  }, { threshold: 0.4 });
  statsObserver.observe(card);
};

const initCatalog = () => {
  const grid = document.querySelector<HTMLDivElement>('#api-projects');
  const form = document.querySelector<HTMLFormElement>('#catalog-filters');
  if (!grid || !form) return;

  let requestId = 0;
  const load = async () => {
    const current = ++requestId;
    const data = new FormData(form);
    const params = Object.fromEntries([...data.entries()].map(([key, value]) => [key, String(value).trim()]));
    try {
      const result = await listProjects({ ...params, pageSize: 50 });
      if (current !== requestId) return;
      grid.innerHTML = result.items.length === 0
        ? '<p class="catalog-empty">No hay proyectos que coincidan con la búsqueda.</p>'
        : result.items.map(projectCard).join('');
      refreshHud();
    } catch (error) {
      if (current !== requestId) return;
      grid.innerHTML = `<p class="catalog-empty">${escapeHtml((error as Error).message || 'No fue posible cargar los proyectos desde la API.')}</p>`;
      refreshHud();
    }
  };

  let debounce: number | undefined;
  form.addEventListener('input', event => {
    window.clearTimeout(debounce);
    debounce = window.setTimeout(load, (event.target as HTMLElement).tagName === 'INPUT' ? 300 : 0);
  });
  form.addEventListener('submit', event => { event.preventDefault(); void load(); });

  Promise.all([listCatalog('tipos-realidad'), listCatalog('areas')])
    .then(([tipos, areas]) => {
      form.querySelector('select[name="tipoRealidad"]')!.insertAdjacentHTML('beforeend', options(tipos));
      form.querySelector('select[name="area"]')!.insertAdjacentHTML('beforeend', options(areas));
    })
    .catch(() => { /* los filtros por catálogo quedan sin opciones si el API no responde */ });

  void load();
  listProjects({ pageSize: 100 })
    .then(result => {
      const devices = new Set(result.items.flatMap(p => p.dispositivos));
      const finished = result.items.filter(p => p.estadoDesarrollo === 'FINALIZADO').length;
      setStat('proyectos', result.total);
      setStat('finalizados', finished);
      setStat('dispositivos', devices.size);
    })
    .catch(() => { /* sin estadísticas si el API no responde: quedan en "—" */ });
};

/** Tarjeta "identificación HUD" de un investigador del directorio público. */
export const memberCard = (member: PublicMember, index: number): string => {
  const photo = safeUrl(member.foto);
  const isTeacher = member.tipoVinculacion === 'DOCENTE';
  return `
  <article class="member-card">
    <span class="hud-corner hud-corner-tl"></span><span class="hud-corner hud-corner-tr"></span>
    <span class="hud-corner hud-corner-bl"></span><span class="hud-corner hud-corner-br"></span>
    <div class="member-card-head">
      <span class="member-card-index">INV.${String(index + 1).padStart(2, '0')}</span>
      <span class="member-card-hairline" aria-hidden="true"></span>
    </div>
    <div class="member-photo-wrap">
      ${photo
        ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(`${member.nombres} ${member.apellidos}`)}" class="member-photo" loading="lazy" />`
        : `<div class="member-photo member-initials" aria-hidden="true">${escapeHtml(member.nombres.charAt(0) + member.apellidos.charAt(0))}</div>`}
    </div>
    <h4>${escapeHtml(`${member.nombres} ${member.apellidos}`)}</h4>
    <span class="member-card-type ${isTeacher ? 'member-card-type--docente' : ''}">${escapeHtml(VINCULACION[member.tipoVinculacion] ?? member.tipoVinculacion)}</span>
    ${member.programaAcademico ? `<p class="member-program">${escapeHtml(member.programaAcademico)}</p>` : ''}
    ${member.bio ? `<p class="member-bio">${escapeHtml(member.bio)}</p>` : ''}
  </article>`;
};

const initMembers = () => {
  const target = document.querySelector<HTMLDivElement>('#members');
  if (!target) return;
  listMembers()
    .then(result => {
      setStat('investigadores', result.items.length);
      target.innerHTML = result.items.length === 0
        ? '<p>Pronto publicaremos a nuestro equipo.</p>'
        : result.items.map(memberCard).join('');
      refreshHud();
      animateBatch('#members .member-card');
    })
    .catch(() => { target.innerHTML = '<p>No fue posible cargar el equipo.</p>'; });
};

const initContactForm = () => {
  const form = document.querySelector<HTMLFormElement>('#contact-form');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = encodeURIComponent(`Contacto Semillero VR/XR - ${data.get('nombre')}`);
    const body = encodeURIComponent(`${data.get('mensaje')}\n\n${data.get('nombre')} <${data.get('correo')}>`);
    window.location.href = `mailto:infelcom@uptc.edu.co?subject=${subject}&body=${body}`;
  });
};
