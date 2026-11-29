import { Header, initHeader } from '../components/Header'
import { Footer } from '../components/Footer'
import { DevelopmentTeam } from '../components/DevelopmentTeam'
import { listCatalog, listMembers, listProjects, type ApiProject, type CatalogItem } from '../api'
import { DEVELOPMENT_STATUS, PLACEHOLDER_COVER, escapeHtml, safeUrl } from '../utils'

const VINCULACION: Record<string, string> = {
  DOCENTE: 'Docente',
  ESTUDIANTE_PREGRADO: 'Estudiante de pregrado',
  ESTUDIANTE_POSGRADO: 'Estudiante de posgrado',
  EGRESADO: 'Egresado'
};

export const projectCard = (project: ApiProject): string => `
  <a href="/proyecto?slug=${encodeURIComponent(project.slug)}" data-link class="catalog-card">
    <div class="catalog-card-media">
      <img src="${escapeHtml(safeUrl(project.imagenPortadaUrl) || PLACEHOLDER_COVER)}" alt="${escapeHtml(project.titulo)}" loading="lazy" />
      ${project.destacado ? '<span class="catalog-card-flag">Destacado</span>' : ''}
    </div>
    <div class="catalog-card-body">
      <div class="catalog-card-tags">
        ${project.tiposRealidad.map(tipo => `<span class="tag tag-gold">${escapeHtml(tipo)}</span>`).join('')}
        <span class="tag">${escapeHtml(DEVELOPMENT_STATUS[project.estadoDesarrollo] ?? project.estadoDesarrollo)}</span>
      </div>
      <h3>${escapeHtml(project.titulo)}</h3>
      <p>${escapeHtml(project.resumen ?? '')}</p>
      ${project.dispositivos.length ? `<p class="catalog-card-devices">${escapeHtml([...project.motores, ...project.dispositivos].join(' · '))}</p>` : ''}
      <span class="catalog-card-link">Ver proyecto &rarr;</span>
    </div>
  </a>
`;

const options = (items: CatalogItem[]) =>
  items.map(item => `<option value="${item.id}">${escapeHtml(item.nombre)}</option>`).join('');

export const renderHome = (container: HTMLDivElement) => {
  document.title = 'Semillero VR/XR | INFELCOM - UPTC';
  container.innerHTML = `
    ${Header()}
    <main>
      <!-- Hero Section del Semillero -->
      <section id="inicio" class="hero-section" style="background: var(--uptc-dark); color: var(--uptc-white); padding: 5rem 2rem; text-align: center; position: relative; overflow: hidden;">
        <!-- Fondo sutil de grilla o patrón para VR -->
        <div style="position: absolute; top:0; left:0; right:0; bottom:0; background: radial-gradient(circle at center, rgba(244,196,0,0.1) 0%, rgba(36,36,36,1) 70%); z-index: 0;"></div>
        
        <div style="position: relative; z-index: 1;">
          <h1 style="font-size: 3.5rem; margin-bottom: 1rem; color: var(--uptc-gold);">Semillero de Realidad Virtual (VR/XR)</h1>
          <p style="font-size: 1.2rem; max-width: 700px; margin: 0 auto; opacity: 0.9;">
            Grupo de Investigación INFELCOM - UPTC. Innovando a través de realidades inmersivas, realidad aumentada, virtual y mixta para transformar el aprendizaje y la industria.
          </p>
          <br/>
          <a href="#catalogo" class="btn-primary" style="background: var(--uptc-gold); color: var(--uptc-black); padding: 0.8rem 1.5rem; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Explorar Proyectos</a>
          <div class="hero-stats" id="hero-stats" aria-live="polite"></div>
        </div>
      </section>

      <!-- Nosotros -->
      <section id="nosotros" style="padding: 4rem 2rem; background: var(--gray-50);">
        <div style="max-width: 1200px; margin: 0 auto; text-align: center;">
          <h2 style="font-size: 2.5rem; color: var(--uptc-black); margin-bottom: 2rem;">¿Quiénes Somos?</h2>
          <p style="font-size: 1.1rem; color: var(--text-secondary); max-width: 800px; margin: 0 auto 3rem auto;">
            Somos un equipo multidisciplinario de la UPTC, enfocado en investigar, desarrollar y aplicar tecnologías inmersivas. Buscamos resolver problemas del entorno mediante simuladores, experiencias interactivas y visualización 3D avanzada.
          </p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; text-align: left;">
            <div style="background: var(--uptc-white); padding: 2rem; border-radius: 8px; border-top: 4px solid var(--uptc-gold); box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <h3 style="color: var(--uptc-dark);">Misión</h3>
              <p style="color: var(--text-secondary); margin-top: 1rem;">Fomentar la investigación y el desarrollo tecnológico en realidades extendidas dentro de la comunidad universitaria y regional, creando soluciones innovadoras.</p>
            </div>
            <div style="background: var(--uptc-white); padding: 2rem; border-radius: 8px; border-top: 4px solid var(--uptc-gold); box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <h3 style="color: var(--uptc-dark);">Visión</h3>
              <p style="color: var(--text-secondary); margin-top: 1rem;">Posicionarnos como el referente principal de la UPTC en innovación y desarrollo de proyectos VR/AR/MR, aportando al progreso tecnológico de Colombia.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Catálogo de Proyectos -->
      <section id="catalogo" style="padding: 4rem 2rem; background: var(--uptc-white); max-width: 1200px; margin: 0 auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <h2 style="font-size: 2.5rem; color: var(--uptc-black);">Catálogo de Proyectos</h2>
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

        <!-- Grid de Proyectos -->
        <div id="api-projects" class="catalog-grid" aria-live="polite">
          ${'<div class="catalog-card catalog-card-skeleton"></div>'.repeat(3)}
        </div>
      </section>

      <!-- Investigadores -->
      <section id="investigadores" style="padding: 4rem 2rem; background: var(--gray-50);">
        <div style="max-width: 1200px; margin: 0 auto; text-align: center;">
          <h2 style="font-size: 2.5rem; color: var(--uptc-black); margin-bottom: 2rem;">Nuestro Equipo de Investigadores</h2>
          <div id="members" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2rem;"></div>
        </div>
      </section>

      ${DevelopmentTeam()}

      <!-- Publicaciones y Transferencia -->
      <section id="publicaciones" style="padding: 4rem 2rem; background: var(--uptc-white);">
        <div style="max-width: 1200px; margin: 0 auto;">
          <h2 style="font-size: 2.5rem; color: var(--uptc-black); margin-bottom: 1rem; text-align: center;">Publicaciones y Transferencia</h2>
          <p style="text-align: center; color: var(--text-secondary); margin-bottom: 3rem;">Artículos, ponencias y divulgación científica de nuestro semillero.</p>
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            <!-- Publ 1 -->
            <div style="padding: 1.5rem; border-left: 4px solid var(--uptc-gold); background: var(--gray-50); border-radius: 0 8px 8px 0;">
              <h4 style="color: var(--uptc-dark); margin-bottom: 0.5rem; font-size: 1.2rem;">Evaluación de la usabilidad en entornos VR para medicina</h4>
              <p style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 0.5rem;">Revista Colombiana de Computación, 2025. <em>Autores: Carlos Pérez, Laura Gómez.</em></p>
              <a href="#" style="color: var(--info); font-weight: 600; font-size: 0.9rem;">Leer Artículo (PDF)</a>
            </div>
            <!-- Publ 2 -->
            <div style="padding: 1.5rem; border-left: 4px solid var(--uptc-gold); background: var(--gray-50); border-radius: 0 8px 8px 0;">
              <h4 style="color: var(--uptc-dark); margin-bottom: 0.5rem; font-size: 1.2rem;">Impacto de la Realidad Aumentada en recorridos de Museos Universitarios</h4>
              <p style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 0.5rem;">Congreso Internacional INFELCOM, 2024. <em>Autores: Equipo VR/XR.</em></p>
              <a href="#" style="color: var(--info); font-weight: 600; font-size: 0.9rem;">Ver Memoria del Evento</a>
            </div>
          </div>
        </div>
      </section>

      <!-- Contacto -->
      <section id="contacto" style="padding: 4rem 2rem; background: var(--uptc-dark); color: var(--uptc-white); text-align: center;">
        <div style="max-width: 600px; margin: 0 auto;">
          <h2 style="font-size: 2.5rem; color: var(--uptc-gold); margin-bottom: 1.5rem;">Contacto</h2>
          <p style="margin-bottom: 2rem; opacity: 0.9;">¿Tienes dudas o te interesa unirte al semillero de VR/XR? Escríbenos y con gusto te responderemos.</p>
          <form id="contact-form" class="contact-form" style="display: flex; flex-direction: column; gap: 1rem; text-align: left;">
            <input name="nombre" type="text" placeholder="Nombre completo" required aria-label="Nombre completo" />
            <input name="correo" type="email" placeholder="Correo electrónico institucional" required aria-label="Correo electrónico" />
            <textarea name="mensaje" rows="4" placeholder="Mensaje..." required aria-label="Mensaje"></textarea>
            <button type="submit" style="background: var(--uptc-gold); color: var(--uptc-black); padding: 0.8rem; border-radius: 4px; font-weight: bold; font-size: 1rem; margin-top: 0.5rem;">Enviar Mensaje</button>
          </form>
        </div>
      </section>
    </main>
    ${Footer()}
  `;

  initHeader();
  initCatalog();
  initMembers();
  initContactForm();

  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
};

const initCatalog = () => {
  const grid = document.querySelector<HTMLDivElement>('#api-projects');
  const form = document.querySelector<HTMLFormElement>('#catalog-filters');
  const stats = document.querySelector<HTMLDivElement>('#hero-stats');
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
    } catch (error) {
      if (current !== requestId) return;
      grid.innerHTML = `<p class="catalog-empty">${escapeHtml((error as Error).message || 'No fue posible cargar los proyectos desde la API.')}</p>`;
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
      if (!stats) return;
      const devices = new Set(result.items.flatMap(p => p.dispositivos));
      const finished = result.items.filter(p => p.estadoDesarrollo === 'FINALIZADO').length;
      stats.innerHTML = `
        <div><strong>${result.total}</strong><span>proyectos publicados</span></div>
        <div><strong>${finished}</strong><span>experiencias finalizadas</span></div>
        <div><strong>${devices.size}</strong><span>dispositivos soportados</span></div>`;
    })
    .catch(() => { /* sin estadísticas si el API no responde */ });
};

const initMembers = () => {
  const target = document.querySelector<HTMLDivElement>('#members');
  if (!target) return;
  listMembers()
    .then(result => {
      target.innerHTML = result.items.length === 0
        ? '<p>Pronto publicaremos a nuestro equipo.</p>'
        : result.items.map(member => {
            const photo = safeUrl(member.foto);
            const isTeacher = member.tipoVinculacion === 'DOCENTE';
            return `
            <div class="member-card">
              ${photo
                ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(member.nombres)}" class="member-photo" />`
                : `<div class="member-photo member-initials" aria-hidden="true">${escapeHtml(member.nombres.charAt(0) + member.apellidos.charAt(0))}</div>`}
              <h4>${escapeHtml(`${member.nombres} ${member.apellidos}`)}</h4>
              <p class="${isTeacher ? 'member-role-lead' : ''}">${escapeHtml(VINCULACION[member.tipoVinculacion] ?? member.tipoVinculacion)}</p>
              ${member.programaAcademico ? `<p class="member-program">${escapeHtml(member.programaAcademico)}</p>` : ''}
            </div>`;
          }).join('');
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
