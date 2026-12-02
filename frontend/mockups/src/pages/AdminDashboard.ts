import {
  ApiError, archiveProject, approveProject, createMember, createProject, deleteMember, deleteProject,
  getAdminProject, getMe, getMyProjects, isLoggedIn, listAdminMembers, listAdminProjects, listCatalog,
  listModeration, logout, publishProject, rejectProject, restoreMember, submitForReview,
  unarchiveProject, updateMember, updatePresentation, updateProject, uploadMedia,
  type AdminMember, type ApiAdminProject, type CatalogItem, type EstadoDesarrollo, type Me
} from '../api';
import { DEVELOPMENT_STATUS, EDITORIAL_STATUS, MEMBER_LINK_TYPE, PLACEHOLDER_COVER, escapeHtml, safeUrl } from '../utils';

type View = 'dashboard' | 'proyectos' | 'moderacion' | 'editor' | 'investigadores' | 'miembro-editor';

interface Catalogs {
  tipos: CatalogItem[];
  motores: CatalogItem[];
  dispositivos: CatalogItem[];
  areas: CatalogItem[];
}

interface GalleryDraft {
  url: string;
  descripcion: string;
}

const svg = (paths: string, size = 20) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICON = {
  dashboard: '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>',
  projects: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line>',
  review: '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>',
  portal: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>',
  trash: '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>',
  up: '<polyline points="18 15 12 9 6 15"></polyline>',
  down: '<polyline points="6 9 12 15 18 9"></polyline>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>',
  archive: '<polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line>',
  send: '<line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>',
  total: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>',
  clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
  check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>',
  x: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>'
};

const MEMBER_STATE: Record<string, string> = {
  ACTIVO: 'Activo',
  EGRESADO: 'Egresado',
  INACTIVO: 'Inactivo'
};

const STATUS_CLASS: Record<string, string> = {
  PUBLICADO: 'status-completed',
  BORRADOR: 'status-paused',
  EN_REVISION: 'status-progress',
  RECHAZADO: 'status-paused',
  ARCHIVADO: 'status-archived'
};

const goTo = (url: string) => {
  history.pushState(null, '', url);
  window.dispatchEvent(new Event('popstate'));
};

export const renderAdminDashboard = async (container: HTMLDivElement) => {
  if (!isLoggedIn()) return goTo('/login');

  let me: Me;
  try {
    me = await getMe();
  } catch {
    logout();
    return goTo('/login');
  }

  document.title = 'Panel | Semillero VR/XR';
  const isCoordinator = me.esCoordinador;
  let currentView: View = 'dashboard';
  let projects: ApiAdminProject[] = [];
  let moderation: ApiAdminProject[] = [];
  let catalogs: Catalogs = { tipos: [], motores: [], dispositivos: [], areas: [] };
  let editing: ApiAdminProject | null = null;
  let gallery: GalleryDraft[] = [];
  let members: AdminMember[] = [];
  let includeDeletedMembers = false;
  let editingMember: AdminMember | null = null;
  let memberFoto: string | null = null;
  let programas: CatalogItem[] = [];
  let searchTerm = '';
  let notice: { type: 'ok' | 'error'; text: string } | null = null;

  const loadData = async () => {
    projects = isCoordinator ? await listAdminProjects() : await getMyProjects();
    moderation = isCoordinator ? await listModeration() : [];
    members = isCoordinator ? (await listAdminMembers(includeDeletedMembers)).items : [];
  };

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      notice = { type: 'ok', text: success };
    } catch (error) {
      notice = { type: 'error', text: (error as Error).message };
      if (error instanceof ApiError && error.status === 401) return goTo('/login');
    }
    await loadData().catch(() => undefined);
    renderApp();
  };

  // ---------- Vistas ----------

  const statCard = (icon: string, color: string, label: string, value: number, valueClass = '') => `
    <div class="stat-card">
      <div class="stat-icon bg-${color}-100 text-${color}-600">${svg(icon, 24)}</div>
      <div>
        <h3>${label}</h3>
        <p class="stat-value ${valueClass}">${value}</p>
      </div>
    </div>`;

  const actionButtons = (project: ApiAdminProject, index: number, total: number) => {
    const p = project.publico;
    const isLeader = project.liderId === me.id;
    const buttons: string[] = [
      `<button class="btn-icon text-blue" title="Editar" data-action="edit" data-id="${p.id}">${svg(ICON.edit, 16)}</button>`
    ];
    if (project.estadoEditorial === 'PUBLICADO' || project.estadoEditorial === 'ARCHIVADO')
      buttons.push(`<a class="btn-icon" title="Ver en el portal" href="/proyecto?slug=${encodeURIComponent(p.slug)}" target="_blank" rel="noopener">${svg(ICON.eye, 16)}</a>`);
    if (isCoordinator) {
      buttons.push(
        `<button class="btn-icon" title="Subir en el catálogo" data-action="up" data-id="${p.id}" ${index === 0 ? 'disabled' : ''}>${svg(ICON.up, 16)}</button>`,
        `<button class="btn-icon" title="Bajar en el catálogo" data-action="down" data-id="${p.id}" ${index === total - 1 ? 'disabled' : ''}>${svg(ICON.down, 16)}</button>`,
        `<button class="btn-icon ${p.destacado ? 'text-yellow' : ''}" title="${p.destacado ? 'Quitar de destacados' : 'Marcar como destacado'}" data-action="feature" data-id="${p.id}">${svg(ICON.star, 16)}</button>`
      );
      if (project.estadoEditorial !== 'PUBLICADO')
        buttons.push(`<button class="btn-icon text-green" title="Publicar" data-action="publish" data-id="${p.id}">${svg(ICON.check, 16)}</button>`);
    } else if (isLeader && project.estadoEditorial === 'BORRADOR') {
      buttons.push(`<button class="btn-icon text-green" title="Enviar a revisión" data-action="submit" data-id="${p.id}">${svg(ICON.send, 16)}</button>`);
    }
    if (!isCoordinator && isLeader && project.estadoEditorial === 'ARCHIVADO')
      buttons.push(`<button class="btn-icon text-green" title="Restaurar" data-action="unarchive" data-id="${p.id}">${svg(ICON.check, 16)}</button>`);
    if ((isCoordinator || isLeader) && (project.estadoEditorial === 'PUBLICADO' || project.estadoEditorial === 'BORRADOR'))
      buttons.push(`<button class="btn-icon" title="Archivar" data-action="archive" data-id="${p.id}">${svg(ICON.archive, 16)}</button>`);
    if (isCoordinator)
      buttons.push(`<button class="btn-icon text-red" title="Eliminar" data-action="delete" data-id="${p.id}">${svg(ICON.trash, 16)}</button>`);
    return `<div class="table-actions">${buttons.join('')}</div>`;
  };

  const projectRows = (list: ApiAdminProject[], withActions = true) => list.length === 0
    ? `<tr><td colspan="6" class="table-empty">No hay proyectos para mostrar.</td></tr>`
    : list.map((project, index) => {
        const p = project.publico;
        const cover = safeUrl(p.imagenPortadaUrl);
        return `
        <tr>
          <td>
            <div class="project-name-cell">
              ${cover
                ? `<img class="project-thumb" src="${escapeHtml(cover)}" alt="" />`
                : `<div class="project-avatar bg-yellow">${escapeHtml(p.titulo.charAt(0).toUpperCase())}</div>`}
              <div>
                <span class="project-title-cell">${escapeHtml(p.titulo)} ${p.destacado ? '<span class="tag tag-gold">Destacado</span>' : ''}</span>
                <span class="project-slug-cell">/${escapeHtml(p.slug)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHtml(project.liderNombre ?? `#${project.liderId}`)}</td>
          <td><span class="status-badge ${STATUS_CLASS[project.estadoEditorial] ?? ''}">${EDITORIAL_STATUS[project.estadoEditorial] ?? project.estadoEditorial}</span></td>
          <td>${escapeHtml(DEVELOPMENT_STATUS[p.estadoDesarrollo] ?? p.estadoDesarrollo)}</td>
          <td>${p.orden}</td>
          ${withActions ? `<td>${actionButtons(project, index, list.length)}</td>` : ''}
        </tr>`;
      }).join('');

  const projectsTable = (list: ApiAdminProject[], title: string) => `
    <section class="admin-projects">
      <div class="admin-projects-header">
        <h2>${title}</h2>
        <div class="admin-projects-actions">
          <div class="search-box">
            ${svg('<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>', 16)}
            <input type="search" placeholder="Buscar proyecto..." class="admin-search" id="admin-search" value="${escapeHtml(searchTerm)}" />
          </div>
        </div>
      </div>
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Proyecto</th>
              <th>Líder</th>
              <th>Estado editorial</th>
              <th>Desarrollo</th>
              <th>Orden</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody id="projects-body">${projectRows(filterProjects(list))}</tbody>
        </table>
      </div>
    </section>`;

  const filterProjects = (list: ApiAdminProject[]) => {
    const term = searchTerm.trim().toLowerCase();
    return term ? list.filter(p => `${p.publico.titulo} ${p.publico.slug}`.toLowerCase().includes(term)) : list;
  };

  const dashboardView = () => {
    const count = (status: string) => projects.filter(p => p.estadoEditorial === status).length;
    return `
      <div class="admin-stats">
        ${statCard(ICON.total, 'blue', 'Total proyectos', projects.length)}
        ${statCard(ICON.check, 'green', 'Publicados', count('PUBLICADO'), 'text-green')}
        ${statCard(ICON.clock, 'yellow', 'Borrador / revisión', count('BORRADOR') + count('EN_REVISION') + count('RECHAZADO'), 'text-yellow')}
        ${statCard(ICON.archive, 'red', 'Archivados', count('ARCHIVADO'), 'text-red')}
      </div>
      ${moderation.length ? `<div class="admin-notice admin-notice-info">Hay ${moderation.length} proyecto(s) esperando revisión. <a href="#" data-view="moderacion">Revisar ahora</a></div>` : ''}
      ${projectsTable(projects, isCoordinator ? 'Proyectos del portal' : 'Mis proyectos')}`;
  };

  const moderationView = () => `
    <section class="admin-projects">
      <div class="admin-projects-header"><h2>Bandeja de moderación</h2></div>
      ${moderation.length === 0 ? '<p class="table-empty">No hay proyectos pendientes de revisión.</p>' : `
      <div class="moderation-list">
        ${moderation.map(project => `
          <article class="moderation-card">
            <img src="${escapeHtml(safeUrl(project.publico.imagenPortadaUrl) || PLACEHOLDER_COVER)}" alt="" />
            <div class="moderation-body">
              <h3>${escapeHtml(project.publico.titulo)}</h3>
              <p>${escapeHtml(project.publico.resumen ?? 'Sin resumen.')}</p>
              <p class="project-slug-cell">Líder: ${escapeHtml(project.liderNombre ?? '')}</p>
              <div class="moderation-actions">
                <button class="btn-outline" data-action="edit" data-id="${project.publico.id}">Revisar contenido</button>
                <button class="btn-outline btn-danger" data-action="reject" data-id="${project.publico.id}">Rechazar</button>
                <button class="btn-primary" data-action="approve" data-id="${project.publico.id}">Aprobar y publicar</button>
              </div>
            </div>
          </article>`).join('')}
      </div>`}
    </section>`;

  // ---------- Investigadores (coordinador) ----------

  const memberRows = (list: AdminMember[]) => list.length === 0
    ? '<tr><td colspan="6" class="table-empty">No hay investigadores para mostrar.</td></tr>'
    : list.map(m => {
        const foto = safeUrl(m.foto);
        const initials = `${m.nombres.charAt(0)}${m.apellidos.charAt(0)}`.toUpperCase();
        const badges = [
          m.esCoordinador ? '<span class="tag tag-gold">Coordinador</span>' : '',
          m.eliminado ? '<span class="status-badge status-archived">Eliminado</span>' : ''
        ].join('');
        return `
        <tr class="${m.eliminado ? 'member-row-deleted' : ''}">
          <td>
            <div class="project-name-cell">
              ${foto
                ? `<img class="member-thumb" src="${escapeHtml(foto)}" alt="" />`
                : `<div class="member-thumb member-thumb-initials bg-yellow">${escapeHtml(initials)}</div>`}
              <div>
                <span class="project-title-cell">${escapeHtml(`${m.nombres} ${m.apellidos}`)} ${badges}</span>
                <span class="project-slug-cell">/${escapeHtml(m.slug)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHtml(MEMBER_LINK_TYPE[m.tipoVinculacion] ?? m.tipoVinculacion)}</td>
          <td>${escapeHtml(m.programaAcademico ?? '—')}</td>
          <td>${m.mostrarCorreo ? escapeHtml(m.correoInstitucional) : '<span class="project-slug-cell">Oculto en el portal</span>'}</td>
          <td>${m.eliminado ? '—' : escapeHtml(MEMBER_STATE[m.estado] ?? m.estado)}</td>
          <td>
            <div class="table-actions">
              ${m.eliminado
                ? `<button class="btn-icon text-green" title="Restaurar" data-member-action="restore" data-id="${m.id}">${svg(ICON.check, 16)}</button>`
                : `
                  <button class="btn-icon text-blue" title="Editar" data-member-action="edit" data-id="${m.id}">${svg(ICON.edit, 16)}</button>
                  <button class="btn-icon text-red" title="${m.esCoordinador ? 'No se puede eliminar al coordinador' : 'Eliminar'}" data-member-action="delete" data-id="${m.id}" ${m.esCoordinador ? 'disabled' : ''}>${svg(ICON.trash, 16)}</button>`}
            </div>
          </td>
        </tr>`;
      }).join('');

  const investigadoresView = () => `
    <section class="admin-projects">
      <div class="admin-projects-header">
        <h2>Investigadores del portal</h2>
        <label class="members-show-deleted">
          <input type="checkbox" id="show-deleted" ${includeDeletedMembers ? 'checked' : ''} />
          Mostrar eliminados
        </label>
      </div>
      <div class="table-container">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Investigador</th>
              <th>Vinculación</th>
              <th>Programa</th>
              <th>Correo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>${memberRows(members)}</tbody>
        </table>
      </div>
    </section>`;

  const memberPhotoField = () => {
    const m = editingMember;
    const foto = safeUrl(memberFoto);
    const initials = m ? `${m.nombres.charAt(0)}${m.apellidos.charAt(0)}`.toUpperCase() : '?';
    return `
      ${foto
        ? `<img id="member-photo-preview" class="member-photo-preview" src="${escapeHtml(foto)}" alt="Vista previa de la foto" />`
        : `<div id="member-photo-preview" class="member-photo-preview member-photo-initials" aria-hidden="true">${escapeHtml(initials)}</div>`}
      <div class="media-field-inputs">
        <label class="btn-outline file-button" id="member-photo-label">Subir foto<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="foto" hidden /></label>
        ${foto ? `<button type="button" class="btn-outline btn-danger" id="btn-quitar-foto">Quitar foto</button>` : ''}
      </div>
      <span class="field-hint">JPG, PNG o WEBP de hasta 5 MB.</span>`;
  };

  // Repinta solo el bloque de la foto sin re-renderizar el formulario (los demás
  // campos podrían tener texto aún sin guardar).
  const refreshMemberPhoto = () => {
    const field = container.querySelector('#member-photo-field');
    if (!field) return;
    field.innerHTML = memberPhotoField();
    bindMemberPhotoEvents();
  };

  const memberEditorView = () => {
    const m = editingMember;
    const value = (v: string | null | undefined) => escapeHtml(v ?? '');
    return `
      <form id="member-form" class="editor-form" novalidate>
        <div class="editor-grid">
          <div class="editor-main">
            <div class="settings-card">
              <h3>Información del investigador</h3>
              <div class="form-group">
                <label for="m-nombres">Nombres *</label>
                <input id="m-nombres" name="nombres" type="text" maxlength="150" required value="${value(m?.nombres)}" />
              </div>
              <div class="form-group">
                <label for="m-apellidos">Apellidos *</label>
                <input id="m-apellidos" name="apellidos" type="text" maxlength="150" required value="${value(m?.apellidos)}" />
              </div>
              <div class="form-group">
                <label for="m-correo">Correo institucional *</label>
                <input id="m-correo" name="correoInstitucional" type="email" maxlength="150" required value="${value(m?.correoInstitucional)}" placeholder="nombre@uptc.edu.co" />
              </div>
              <div class="form-group">
                <label for="m-vinculacion">Tipo de vinculación *</label>
                <select id="m-vinculacion" name="tipoVinculacion" class="form-select">
                  ${Object.entries(MEMBER_LINK_TYPE).map(([k, label]) => `<option value="${k}" ${m?.tipoVinculacion === k ? 'selected' : ''}>${label}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="m-programa">Programa académico</label>
                <input id="m-programa" name="programaAcademico" type="text" maxlength="150" list="programas-list" value="${value(m?.programaAcademico)}" />
                <datalist id="programas-list">${programas.map(p => `<option value="${escapeHtml(p.nombre)}"></option>`).join('')}</datalist>
              </div>
              <div class="form-group">
                <label for="m-bio">Bio <span class="field-hint" id="bio-count">${(m?.bio ?? '').length}/2000</span></label>
                <textarea id="m-bio" name="bio" rows="5" maxlength="2000">${value(m?.bio)}</textarea>
              </div>
              <div class="form-group toggle-group">
                <label class="toggle-switch">
                  <input type="checkbox" name="mostrarCorreo" ${m?.mostrarCorreo ? 'checked' : ''}>
                  <span class="slider round"></span>
                </label>
                <span>Mostrar correo en el portal</span>
              </div>
            </div>
          </div>

          <aside class="editor-side">
            <div class="settings-card">
              <h3>Foto</h3>
              <div class="member-photo-field" id="member-photo-field">${memberPhotoField()}</div>
            </div>
          </aside>
        </div>
        <p id="form-error" class="admin-notice admin-notice-error hidden" role="alert"></p>
        <div class="editor-footer">
          <button type="button" class="btn-outline" data-view="investigadores">Cancelar</button>
          <button type="submit" class="btn-primary">${m ? 'Guardar cambios' : 'Crear investigador'}</button>
        </div>
      </form>`;
  };

  const checkboxGroup = (name: string, items: CatalogItem[], selected: number[]) => `
    <div class="checkbox-grid">
      ${items.map(item => `
        <label class="checkbox-chip">
          <input type="checkbox" name="${name}" value="${item.id}" ${selected.includes(item.id) ? 'checked' : ''} />
          <span>${escapeHtml(item.nombre)}</span>
        </label>`).join('')}
    </div>`;

  const galleryEditor = () => gallery.length === 0
    ? '<p class="field-hint">Aún no hay imágenes en la galería.</p>'
    : gallery.map((image, index) => `
      <div class="gallery-editor-item">
        <img src="${escapeHtml(safeUrl(image.url))}" alt="" />
        <div class="gallery-editor-fields">
          <input type="text" data-gallery-caption="${index}" value="${escapeHtml(image.descripcion)}" placeholder="Descripción de la imagen" />
          <span class="field-hint">${escapeHtml(image.url)}</span>
        </div>
        <div class="gallery-editor-actions">
          <button type="button" class="btn-icon" title="Subir" data-gallery-move="${index}" data-dir="-1" ${index === 0 ? 'disabled' : ''}>${svg(ICON.up, 16)}</button>
          <button type="button" class="btn-icon" title="Bajar" data-gallery-move="${index}" data-dir="1" ${index === gallery.length - 1 ? 'disabled' : ''}>${svg(ICON.down, 16)}</button>
          <button type="button" class="btn-icon" title="Usar como portada" data-gallery-cover="${index}">${svg(ICON.star, 16)}</button>
          <button type="button" class="btn-icon text-red" title="Quitar" data-gallery-remove="${index}">${svg(ICON.x, 16)}</button>
        </div>
      </div>`).join('');

  const editorView = () => {
    const p = editing?.publico;
    const value = (v: string | number | null | undefined) => escapeHtml(v ?? '');
    const readOnly = editing?.soloLectura && !isCoordinator;
    return `
      <form id="project-form" class="editor-form" novalidate>
        ${editing?.comentarioRechazo ? `<div class="admin-notice admin-notice-error"><strong>Comentario del coordinador:</strong> ${escapeHtml(editing.comentarioRechazo)}</div>` : ''}
        ${readOnly ? '<div class="admin-notice admin-notice-error">Este proyecto está en solo lectura porque su líder no está activo.</div>' : ''}
        <div class="editor-grid">
          <div class="editor-main">
            <div class="settings-card">
              <h3>Información general</h3>
              <div class="form-group">
                <label for="f-titulo">Nombre del proyecto *</label>
                <input id="f-titulo" name="titulo" type="text" maxlength="200" required value="${value(p?.titulo)}" placeholder="Ej: Laboratorio de IA en VR" />
              </div>
              <div class="form-group">
                <label for="f-resumen">Resumen (se muestra en la tarjeta del catálogo)</label>
                <textarea id="f-resumen" name="resumen" rows="2" maxlength="400">${value(p?.resumen)}</textarea>
              </div>
              <div class="form-group">
                <label for="f-descripcion">Descripción completa</label>
                <textarea id="f-descripcion" name="descripcion" rows="8" placeholder="Separa los párrafos con una línea en blanco.">${value(p?.descripcion)}</textarea>
              </div>
              <div class="form-group">
                <label for="f-caracteristicas">Características (una por línea)</label>
                <textarea id="f-caracteristicas" name="caracteristicas" rows="5">${value(p?.caracteristicas.join('\n'))}</textarea>
              </div>
              <div class="form-group">
                <label for="f-publico">Público objetivo</label>
                <textarea id="f-publico" name="publicoObjetivo" rows="3">${value(p?.publicoObjetivo)}</textarea>
              </div>
            </div>

            <div class="settings-card">
              <h3>Multimedia</h3>
              <div class="form-group">
                <label for="f-portada">Imagen de portada</label>
                <div class="media-field">
                  <img id="cover-preview" class="cover-preview ${p?.imagenPortadaUrl ? '' : 'hidden'}" src="${escapeHtml(safeUrl(p?.imagenPortadaUrl))}" alt="Vista previa de la portada" />
                  <div class="media-field-inputs">
                    <input id="f-portada" name="imagenPortadaUrl" type="text" value="${value(p?.imagenPortadaUrl)}" placeholder="/assets/... o https://..." />
                    <label class="btn-outline file-button">Subir imagen<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="cover" hidden /></label>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label>Galería de imágenes</label>
                <div id="gallery-editor">${galleryEditor()}</div>
                <label class="btn-outline file-button">Agregar imágenes<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-upload="gallery" hidden /></label>
                <span class="field-hint">JPG, PNG o WEBP de hasta 5 MB. Arrastra el orden con las flechas.</span>
              </div>
              <div class="form-group">
                <label for="f-manual">Manual de usuario (PDF)</label>
                <div class="media-field-inputs">
                  <input id="f-manual" name="urlManual" type="text" value="${value(p?.urlManual)}" placeholder="/assets/.../manual.pdf" />
                  <label class="btn-outline file-button">Subir PDF<input type="file" accept="application/pdf" data-upload="manual" hidden /></label>
                </div>
                <span class="field-hint">PDF de hasta 25 MB.</span>
              </div>
              <div class="form-group">
                <label for="f-github">Repositorio GitHub</label>
                <input id="f-github" name="urlGithub" type="url" value="${value(p?.urlGithub)}" placeholder="https://github.com/organizacion/repositorio" />
              </div>
            </div>
          </div>

          <aside class="editor-side">
            <div class="settings-card">
              <h3>Estado</h3>
              <div class="form-group">
                <label for="f-estado">Estado de desarrollo</label>
                <select id="f-estado" name="estadoDesarrollo" class="form-select">
                  ${Object.entries(DEVELOPMENT_STATUS).map(([k, label]) => `<option value="${k}" ${p?.estadoDesarrollo === k ? 'selected' : ''}>${label}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="f-inicio">Fecha de inicio</label>
                <input id="f-inicio" name="fechaInicio" type="date" value="${value(p?.fechaInicio)}" />
              </div>
              <div class="form-group">
                <label for="f-fin">Fecha de finalización</label>
                <input id="f-fin" name="fechaFin" type="date" value="${value(p?.fechaFin)}" />
              </div>
              ${editing ? `<p class="field-hint">Estado editorial: <strong>${EDITORIAL_STATUS[editing.estadoEditorial]}</strong></p>` : ''}
              ${isCoordinator ? `
              <div class="form-group toggle-group">
                <label class="toggle-switch">
                  <input type="checkbox" name="destacado" ${p?.destacado ? 'checked' : ''}>
                  <span class="slider round"></span>
                </label>
                <span>Proyecto destacado</span>
              </div>
              <div class="form-group">
                <label for="f-orden">Posición en el catálogo</label>
                <input id="f-orden" name="orden" type="number" min="0" value="${p?.orden ?? ''}" placeholder="Al final" />
              </div>` : ''}
            </div>
            <div class="settings-card">
              <h3>Ficha técnica</h3>
              <div class="form-group">
                <label for="f-area">Área temática</label>
                <select id="f-area" name="areaTematicaId" class="form-select">
                  <option value="">Sin área</option>
                  ${catalogs.areas.map(a => `<option value="${a.id}" ${editing?.areaTematicaId === a.id ? 'selected' : ''}>${escapeHtml(a.nombre)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group"><label>Tipo de realidad</label>${checkboxGroup('tiposRealidadIds', catalogs.tipos, editing?.tiposRealidadIds ?? [])}</div>
              <div class="form-group"><label>Motor</label>${checkboxGroup('motoresIds', catalogs.motores, editing?.motoresIds ?? [])}</div>
              <div class="form-group"><label>Dispositivos</label>${checkboxGroup('dispositivosIds', catalogs.dispositivos, editing?.dispositivosIds ?? [])}</div>
              <p class="field-hint">Para publicar se necesita al menos un tipo de realidad, un motor y un dispositivo.</p>
            </div>
          </aside>
        </div>
        <p id="form-error" class="admin-notice admin-notice-error hidden" role="alert"></p>
        <div class="editor-footer">
          <button type="button" class="btn-outline" data-view="proyectos">Cancelar</button>
          <button type="submit" class="btn-outline" value="save" ${readOnly ? 'disabled' : ''}>Guardar borrador</button>
          <button type="submit" class="btn-primary" value="publish" ${readOnly ? 'disabled' : ''}>${isCoordinator ? 'Guardar y publicar' : 'Guardar y enviar a revisión'}</button>
        </div>
      </form>`;
  };

  const getHeaderTitle = () => {
    switch (currentView) {
      case 'dashboard': return { title: 'Dashboard', desc: 'Vista general de los proyectos del semillero.' };
      case 'proyectos': return { title: 'Proyectos', desc: 'Crea, edita, ordena y publica los proyectos del portal.' };
      case 'moderacion': return { title: 'Moderación', desc: 'Proyectos enviados a revisión por los integrantes.' };
      case 'editor': return editing
        ? { title: 'Editar proyecto', desc: editing.publico.titulo }
        : { title: 'Nuevo proyecto', desc: 'Completa la información que se mostrará en el portal.' };
      case 'investigadores': return { title: 'Investigadores', desc: 'Agrega, edita o elimina a los investigadores que aparecen en el portal.' };
      case 'miembro-editor': return editingMember
        ? { title: 'Editar investigador', desc: `${editingMember.nombres} ${editingMember.apellidos}` }
        : { title: 'Nuevo investigador', desc: 'Completa la información que se mostrará en el portal.' };
    }
  };

  const renderViewContent = () => {
    // Estas vistas solo existen para el coordinador: un integrante nunca las ve.
    if (!isCoordinator && (currentView === 'investigadores' || currentView === 'miembro-editor'))
      return dashboardView();
    switch (currentView) {
      case 'dashboard': return dashboardView();
      case 'proyectos': return projectsTable(projects, isCoordinator ? 'Todos los proyectos' : 'Mis proyectos');
      case 'moderacion': return moderationView();
      case 'editor': return editorView();
      case 'investigadores': return investigadoresView();
      case 'miembro-editor': return memberEditorView();
    }
  };

  const navItem = (view: View, icon: string, label: string, badge = 0) => `
    <a href="#" class="admin-nav-item ${currentView === view ? 'active' : ''}" data-view="${view}">
      ${svg(icon)}
      <span>${label}</span>
      ${badge ? `<span class="nav-badge">${badge}</span>` : ''}
    </a>`;

  const renderApp = () => {
    const { title, desc } = getHeaderTitle();
    const initials = `${me.nombres.charAt(0)}${me.apellidos.charAt(0)}`;

    container.innerHTML = `
      <div class="admin-dashboard">
        <!-- Sidebar -->
        <aside class="admin-sidebar">
          <div class="admin-brand">
            <div class="brand-logo">
              <div class="brand-icon">VR</div>
              <h2>Semillero VR/XR</h2>
            </div>
          </div>
          <div class="admin-user-profile">
            <div class="admin-avatar admin-avatar-initials" aria-hidden="true">${escapeHtml(initials)}</div>
            <div class="admin-user-info">
              <p class="admin-name">${escapeHtml(`${me.nombres} ${me.apellidos}`)}</p>
              <p class="admin-role">${isCoordinator ? 'Docente Coordinador' : 'Integrante del semillero'}</p>
            </div>
          </div>
          <nav class="admin-nav">
            ${navItem('dashboard', ICON.dashboard, 'Dashboard')}
            ${navItem('proyectos', ICON.projects, isCoordinator ? 'Repositorio Proyectos' : 'Mis Proyectos')}
            ${isCoordinator ? navItem('moderacion', ICON.review, 'Moderación', moderation.length) : ''}
            ${isCoordinator ? navItem('investigadores', ICON.users, 'Investigadores') : ''}
          </nav>
          <div class="admin-logout">
            <a href="/" data-link class="admin-nav-item">${svg(ICON.portal)}<span>Ver portal</span></a>
            <a href="#" class="admin-nav-item" id="logout">${svg(ICON.logout)}<span>Cerrar Sesión</span></a>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="admin-main">
          <header class="admin-header shadow-sm">
            <div>
              <h1 class="animate-fade-up">${escapeHtml(title)}</h1>
              <p class="text-gray animate-fade-up" style="animation-delay: 0.1s;">${escapeHtml(desc)}</p>
            </div>
            <div class="header-actions">
              ${currentView !== 'editor' && currentView !== 'miembro-editor' && currentView !== 'investigadores'
                ? `<button class="btn-primary" id="btn-crear-proyecto">${svg(ICON.plus, 16)} Nuevo Proyecto</button>` : ''}
              ${currentView === 'investigadores'
                ? `<button class="btn-primary" id="btn-crear-miembro">${svg(ICON.plus, 16)} Nuevo investigador</button>` : ''}
            </div>
          </header>

          <div class="admin-content animate-fade-up" style="animation-delay: 0.1s;">
            ${notice ? `<div class="admin-notice admin-notice-${notice.type === 'ok' ? 'ok' : 'error'}" role="status">${escapeHtml(notice.text)}</div>` : ''}
            ${renderViewContent()}
          </div>
        </main>
      </div>
    `;
    notice = null;
    bindEvents();
  };

  // ---------- Acciones ----------

  const openEditor = async (id: number | null) => {
    try {
      editing = id === null ? null : await getAdminProject(id).catch(async error => {
        // Los integrantes no tienen acceso a /admin: usan la copia que ya trae /me/proyectos.
        const own = projects.find(p => p.publico.id === id);
        if (own) return own;
        throw error;
      });
    } catch (error) {
      notice = { type: 'error', text: (error as Error).message };
      return renderApp();
    }
    gallery = (editing?.publico.galeria ?? []).map(g => ({ url: g.url, descripcion: g.descripcion ?? '' }));
    currentView = 'editor';
    renderApp();
    window.scrollTo(0, 0);
  };

  const move = async (id: number, direction: -1 | 1) => {
    const ordered = [...projects];
    const index = ordered.findIndex(p => p.publico.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ordered.length) return;
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    // Renumera 1..n para que el orden quede explícito y sin empates.
    await run(() => Promise.all(ordered.map((p, i) =>
      p.publico.orden === i + 1 ? Promise.resolve() : updatePresentation(p.publico.id, p.publico.destacado, i + 1))),
      'Orden del catálogo actualizado.');
  };

  const handleAction = async (action: string, id: number) => {
    const project = projects.find(p => p.publico.id === id) ?? moderation.find(p => p.publico.id === id);
    const name = project?.publico.titulo ?? 'el proyecto';
    switch (action) {
      case 'edit': return openEditor(id);
      case 'up': return move(id, -1);
      case 'down': return move(id, 1);
      case 'feature':
        return run(() => updatePresentation(id, !project?.publico.destacado, project?.publico.orden ?? 0),
          project?.publico.destacado ? 'Proyecto quitado de destacados.' : 'Proyecto marcado como destacado.');
      case 'publish': return run(() => publishProject(id), `«${name}» publicado en el portal.`);
      case 'submit': return run(() => submitForReview(id), `«${name}» enviado a revisión.`);
      case 'approve': return run(() => approveProject(id), `«${name}» aprobado y publicado.`);
      case 'reject': {
        const comment = prompt(`¿Por qué se rechaza «${name}»? El comentario se mostrará al líder.`);
        if (!comment?.trim()) return;
        return run(() => rejectProject(id, comment.trim()), `«${name}» devuelto a borrador con comentarios.`);
      }
      case 'archive':
        if (!confirm(`¿Archivar «${name}»? Dejará de aparecer en el catálogo, pero su enlace seguirá disponible.`)) return;
        return run(() => archiveProject(id), `«${name}» archivado.`);
      case 'unarchive': return run(() => unarchiveProject(id), `«${name}» restaurado.`);
      case 'delete':
        if (!confirm(`¿Eliminar «${name}»? Desaparecerá del portal y del panel.`)) return;
        return run(() => deleteProject(id), `«${name}» eliminado.`);
    }
  };

  const openMemberEditor = (id: number | null) => {
    editingMember = id === null ? null : members.find(m => m.id === id) ?? null;
    memberFoto = editingMember?.foto ?? null;
    currentView = 'miembro-editor';
    renderApp();
    window.scrollTo(0, 0);
  };

  const handleMemberAction = async (action: string, id: number) => {
    const member = members.find(m => m.id === id);
    const name = member ? `${member.nombres} ${member.apellidos}` : 'el investigador';
    switch (action) {
      case 'edit': return openMemberEditor(id);
      case 'restore': return run(() => restoreMember(id), `«${name}» restaurado.`);
      case 'delete':
        if (!confirm(`¿Eliminar a «${name}»? Dejará de aparecer en el portal, pero podrás restaurarlo después.`)) return;
        return run(() => deleteMember(id), `«${name}» eliminado.`);
    }
  };

  const saveMember = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? '').trim() || null;
    const errorBox = form.querySelector<HTMLParagraphElement>('#form-error')!;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const showError = (message: string) => {
      errorBox.textContent = message;
      errorBox.classList.remove('hidden');
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const payload = {
      nombres: text('nombres') ?? '',
      apellidos: text('apellidos') ?? '',
      correoInstitucional: text('correoInstitucional') ?? '',
      tipoVinculacion: text('tipoVinculacion') ?? 'ESTUDIANTE_PREGRADO',
      programaAcademico: text('programaAcademico'),
      bio: text('bio'),
      foto: memberFoto,
      mostrarCorreo: data.get('mostrarCorreo') === 'on'
    };
    if (!payload.nombres || !payload.apellidos) return showError('Nombres y apellidos son obligatorios.');
    if (!payload.correoInstitucional) return showError('El correo institucional es obligatorio.');

    button.disabled = true;
    errorBox.classList.add('hidden');
    try {
      if (editingMember) await updateMember(editingMember.id, payload);
      else await createMember(payload);
    } catch (error) {
      button.disabled = false;
      if (error instanceof ApiError && error.status === 401) return goTo('/login');
      return showError((error as Error).message);
    }

    notice = { type: 'ok', text: editingMember ? `«${payload.nombres} ${payload.apellidos}» actualizado.` : `«${payload.nombres} ${payload.apellidos}» agregado al portal.` };
    editingMember = null;
    currentView = 'investigadores';
    await loadData().catch(() => undefined);
    renderApp();
  };

  const handleMemberPhotoUpload = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const label = container.querySelector('#member-photo-label');
    const errorBox = container.querySelector<HTMLParagraphElement>('#form-error');
    if (file.size > 5 * 1024 * 1024) {
      if (errorBox) {
        errorBox.textContent = 'La foto no puede superar los 5 MB.';
        errorBox.classList.remove('hidden');
      }
      return;
    }
    const original = label?.firstChild?.textContent ?? '';
    if (label?.firstChild) label.firstChild.textContent = 'Subiendo…';
    try {
      const { url } = await uploadMedia(file);
      memberFoto = url;
      refreshMemberPhoto();
    } catch (error) {
      if (errorBox) {
        errorBox.textContent = (error as Error).message;
        errorBox.classList.remove('hidden');
      }
      if (label?.firstChild) label.firstChild.textContent = original;
    }
  };

  // Eventos del bloque de foto (se reatan cada vez que refreshMemberPhoto repinta).
  const bindMemberPhotoEvents = () => {
    container.querySelector<HTMLInputElement>('input[data-upload="foto"]')
      ?.addEventListener('change', e => void handleMemberPhotoUpload(e.target as HTMLInputElement));
    container.querySelector('#btn-quitar-foto')
      ?.addEventListener('click', () => { memberFoto = null; refreshMemberPhoto(); });
  };

  const readIds = (form: HTMLFormElement, name: string) =>
    [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map(i => Number(i.value));

  const saveProject = async (form: HTMLFormElement, publish: boolean) => {
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? '').trim() || null;
    const errorBox = form.querySelector<HTMLParagraphElement>('#form-error')!;
    const buttons = form.querySelectorAll<HTMLButtonElement>('button[type="submit"]');
    const showError = (message: string) => {
      errorBox.textContent = message;
      errorBox.classList.remove('hidden');
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const titulo = text('titulo');
    if (!titulo) return showError('El nombre del proyecto es obligatorio.');

    const base = {
      titulo,
      resumen: text('resumen'),
      descripcion: text('descripcion'),
      fechaInicio: text('fechaInicio'),
      fechaFin: text('fechaFin'),
      estadoDesarrollo: (text('estadoDesarrollo') ?? 'FORMULACION') as EstadoDesarrollo,
      areaTematicaId: text('areaTematicaId') ? Number(text('areaTematicaId')) : null
    };

    buttons.forEach(b => (b.disabled = true));
    errorBox.classList.add('hidden');
    let id = editing?.publico.id ?? null;
    try {
      if (id === null) id = (await createProject(base)).publico.id;
      await updateProject(id, {
        ...base,
        urlGithub: text('urlGithub'),
        tiposRealidadIds: readIds(form, 'tiposRealidadIds'),
        motoresIds: readIds(form, 'motoresIds'),
        dispositivosIds: readIds(form, 'dispositivosIds'),
        imagenPortadaUrl: text('imagenPortadaUrl'),
        urlManual: text('urlManual'),
        publicoObjetivo: text('publicoObjetivo'),
        caracteristicas: text('caracteristicas'),
        galeria: gallery.map(g => ({ url: g.url, descripcion: g.descripcion.trim() || null }))
      });
      if (isCoordinator) {
        const orden = text('orden');
        const current = editing?.publico.orden ?? 0;
        await updatePresentation(id, data.get('destacado') === 'on',
          orden === null ? (editing ? current : Math.max(0, ...projects.map(p => p.publico.orden)) + 1) : Number(orden));
      }
      if (publish) await (isCoordinator ? publishProject(id) : submitForReview(id));
    } catch (error) {
      // Si el proyecto ya se creó, seguimos editándolo para no duplicarlo al reintentar.
      if (id !== null && !editing) {
        const createdId = id;
        editing = await getAdminProject(createdId)
          .catch(async () => (await getMyProjects()).find(p => p.publico.id === createdId) ?? null)
          .catch(() => null);
      }
      buttons.forEach(b => (b.disabled = false));
      return showError((error as Error).message);
    }

    notice = {
      type: 'ok',
      text: publish
        ? (isCoordinator ? `«${titulo}» guardado y publicado.` : `«${titulo}» guardado y enviado a revisión.`)
        : `«${titulo}» guardado.`
    };
    editing = null;
    currentView = 'proyectos';
    await loadData().catch(() => undefined);
    renderApp();
  };

  const refreshGallery = () => {
    const target = container.querySelector('#gallery-editor');
    if (target) target.innerHTML = galleryEditor();
  };

  const setCover = (url: string) => {
    const input = container.querySelector<HTMLInputElement>('#f-portada');
    const preview = container.querySelector<HTMLImageElement>('#cover-preview');
    if (input) input.value = url;
    if (preview) {
      preview.src = safeUrl(url);
      preview.classList.toggle('hidden', !safeUrl(url));
    }
  };

  const handleUpload = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    if (files.length === 0) return;
    const label = input.closest('label');
    const original = label?.firstChild?.textContent ?? '';
    if (label?.firstChild) label.firstChild.textContent = 'Subiendo…';
    const errorBox = container.querySelector<HTMLParagraphElement>('#form-error');
    try {
      for (const file of files) {
        const { url } = await uploadMedia(file);
        if (input.dataset.upload === 'cover') setCover(url);
        else if (input.dataset.upload === 'manual') container.querySelector<HTMLInputElement>('#f-manual')!.value = url;
        else gallery.push({ url, descripcion: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') });
      }
      refreshGallery();
      errorBox?.classList.add('hidden');
    } catch (error) {
      if (errorBox) {
        errorBox.textContent = (error as Error).message;
        errorBox.classList.remove('hidden');
      }
    } finally {
      if (label?.firstChild) label.firstChild.textContent = original;
      input.value = '';
    }
  };

  const bindEvents = () => {
    container.querySelectorAll<HTMLElement>('[data-view]').forEach(item => {
      item.addEventListener('click', e => {
        e.preventDefault();
        currentView = (item.dataset.view as View) || 'dashboard';
        editing = null;
        editingMember = null;
        renderApp();
      });
    });

    container.querySelector('#logout')?.addEventListener('click', e => {
      e.preventDefault();
      logout();
      goTo('/');
    });

    container.querySelector('#btn-crear-proyecto')?.addEventListener('click', () => void openEditor(null));
    container.querySelector('#btn-crear-miembro')?.addEventListener('click', () => openMemberEditor(null));

    container.querySelector<HTMLInputElement>('#show-deleted')?.addEventListener('change', e => {
      includeDeletedMembers = (e.target as HTMLInputElement).checked;
      void run(() => listAdminMembers(includeDeletedMembers).then(r => { members = r.items; }),
        includeDeletedMembers ? 'Mostrando también los eliminados.' : 'Ocultando los eliminados.');
    });

    container.querySelectorAll<HTMLButtonElement>('button[data-member-action]').forEach(button => {
      button.addEventListener('click', () => {
        button.disabled = true;
        void handleMemberAction(button.dataset.memberAction!, Number(button.dataset.id)).finally(() => {
          if (button.isConnected) button.disabled = false;
        });
      });
    });

    const memberForm = container.querySelector<HTMLFormElement>('#member-form');
    if (memberForm) {
      memberForm.addEventListener('submit', e => {
        e.preventDefault();
        void saveMember(memberForm);
      });
      memberForm.querySelector<HTMLTextAreaElement>('#m-bio')?.addEventListener('input', e => {
        const counter = memberForm.querySelector('#bio-count');
        if (counter) counter.textContent = `${(e.target as HTMLTextAreaElement).value.length}/2000`;
      });
      bindMemberPhotoEvents();
    }

    container.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach(button => {
      button.addEventListener('click', () => {
        button.disabled = true;
        void handleAction(button.dataset.action!, Number(button.dataset.id)).finally(() => {
          if (button.isConnected) button.disabled = false;
        });
      });
    });

    const search = container.querySelector<HTMLInputElement>('#admin-search');
    search?.addEventListener('input', () => {
      searchTerm = search.value;
      const body = container.querySelector('#projects-body');
      if (body) body.innerHTML = projectRows(filterProjects(projects));
      body?.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach(button =>
        button.addEventListener('click', () => void handleAction(button.dataset.action!, Number(button.dataset.id))));
    });

    const form = container.querySelector<HTMLFormElement>('#project-form');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const submitter = (e as SubmitEvent).submitter as HTMLButtonElement | null;
      void saveProject(form, submitter?.value === 'publish');
    });
    form.querySelector<HTMLInputElement>('#f-portada')?.addEventListener('change', e => setCover((e.target as HTMLInputElement).value.trim()));
    form.querySelectorAll<HTMLInputElement>('input[data-upload]').forEach(input =>
      input.addEventListener('change', () => void handleUpload(input)));

    const galleryBox = form.querySelector<HTMLDivElement>('#gallery-editor')!;
    galleryBox.addEventListener('input', e => {
      const field = e.target as HTMLInputElement;
      if (field.dataset.galleryCaption) gallery[Number(field.dataset.galleryCaption)].descripcion = field.value;
    });
    galleryBox.addEventListener('click', e => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!button) return;
      if (button.dataset.galleryRemove) gallery.splice(Number(button.dataset.galleryRemove), 1);
      if (button.dataset.galleryCover) setCover(gallery[Number(button.dataset.galleryCover)].url);
      if (button.dataset.galleryMove) {
        const from = Number(button.dataset.galleryMove);
        const to = from + Number(button.dataset.dir);
        [gallery[from], gallery[to]] = [gallery[to], gallery[from]];
      }
      refreshGallery();
    });
  };

  // ---------- Arranque ----------
  container.innerHTML = '<div class="page-message"><p>Cargando panel…</p></div>';
  try {
    const [tipos, motores, dispositivos, areas, programasCatalogo] = await Promise.all([
      listCatalog('tipos-realidad'), listCatalog('motores'), listCatalog('dispositivos'), listCatalog('areas'),
      listCatalog('programas'), loadData()
    ]);
    catalogs = { tipos, motores, dispositivos, areas };
    programas = programasCatalogo;
  } catch (error) {
    notice = { type: 'error', text: (error as Error).message };
  }
  renderApp();
};
