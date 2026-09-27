import { archiveProject, createProject, getMyProjects } from '../api';

export const renderAdminDashboard = (container: HTMLDivElement) => {
  let currentView = 'dashboard';
  let isModalOpen = false;

  const renderViewContent = () => {
    switch(currentView) {
      case 'dashboard':
        return `
          <div class="admin-stats">
            <div class="stat-card">
              <div class="stat-icon bg-blue-100 text-blue-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
              </div>
              <div>
                <h3>Total Proyectos</h3>
                <p class="stat-value">24</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-yellow-100 text-yellow-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
              <div>
                <h3>En Progreso</h3>
                <p class="stat-value text-yellow">12</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-green-100 text-green-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              </div>
              <div>
                <h3>Completados</h3>
                <p class="stat-value text-green">8</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-red-100 text-red-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg>
              </div>
              <div>
                <h3>En Pausa</h3>
                <p class="stat-value text-red">4</p>
              </div>
            </div>
          </div>
          
          <section class="admin-projects">
            <div class="admin-projects-header">
              <h2>Proyectos Recientes</h2>
              <div class="admin-projects-actions">
                <div class="search-box">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  <input type="text" placeholder="Buscar proyecto..." class="admin-search" />
                </div>
              </div>
            </div>
            <div class="table-container">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Nombre del Proyecto</th>
                    <th>Líder</th>
                    <th>Estado</th>
                    <th>Fecha Inicio</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody id="my-projects-body">
                  <tr>
                    <td>
                      <div class="project-name-cell">
                        <div class="project-avatar bg-blue">S</div>
                        <span>Sistema de Gestión Ambiental</span>
                      </div>
                    </td>
                    <td>Dra. Maria López</td>
                    <td><span class="status-badge status-progress">En Progreso</span></td>
                    <td>12 Ene 2024</td>
                    <td>
                      <button class="btn-icon text-blue" title="Editar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
                      <button class="btn-icon text-red" title="Eliminar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="project-name-cell">
                        <div class="project-avatar bg-green">A</div>
                        <span>App de Movilidad Estudiantil</span>
                      </div>
                    </td>
                    <td>Ing. Carlos Ruiz</td>
                    <td><span class="status-badge status-completed">Completado</span></td>
                    <td>05 Nov 2023</td>
                    <td>
                      <button class="btn-icon text-blue" title="Editar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
                      <button class="btn-icon text-red" title="Eliminar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="project-name-cell">
                        <div class="project-avatar bg-yellow">P</div>
                        <span>Plataforma de Tutorías</span>
                      </div>
                    </td>
                    <td>Lic. Ana Torres</td>
                    <td><span class="status-badge status-paused">En Pausa</span></td>
                    <td>20 Feb 2024</td>
                    <td>
                      <button class="btn-icon text-blue" title="Editar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
                      <button class="btn-icon text-red" title="Eliminar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        `;
      case 'proyectos':
        return `
          <div class="admin-projects" style="margin-top: 2rem;">
            <div class="admin-projects-header">
              <h2>Todos los Proyectos</h2>
              <button class="btn-outline">Exportar CSV</button>
            </div>
            <div class="table-container">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Facultad</th>
                    <th>Presupuesto</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>#001</td><td>Sistema Ambiental</td><td>Ingeniería</td><td>$45,000</td></tr>
                  <tr><td>#002</td><td>App Movilidad</td><td>Ingeniería</td><td>$22,500</td></tr>
                  <tr><td>#003</td><td>Tutorías</td><td>Educación</td><td>$12,000</td></tr>
                  <tr><td>#004</td><td>Lab Virtual</td><td>Ciencias</td><td>$85,000</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        `;
      case 'usuarios':
        return `
          <div class="admin-projects" style="margin-top: 2rem;">
            <div class="admin-projects-header">
              <h2>Gestión de Usuarios</h2>
              <button class="btn-outline">+ Añadir Usuario</button>
            </div>
            <div class="table-container">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Último Acceso</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div class="project-name-cell">
                        <img src="https://i.pravatar.cc/150?img=11" alt="avatar" class="user-avatar" />
                        <div>
                          <p class="user-name">Dr. Mario Perez</p>
                          <p class="user-email">mario.perez@uptc.edu.co</p>
                        </div>
                      </div>
                    </td>
                    <td>Integrante del Semillero</td>
                    <td>Hace 2 horas</td>
                    <td><span class="status-badge status-completed">Activo</span></td>
                  </tr>
                  <tr>
                    <td>
                      <div class="project-name-cell">
                        <img src="https://i.pravatar.cc/150?img=5" alt="avatar" class="user-avatar" />
                        <div>
                          <p class="user-name">Admin Principal</p>
                          <p class="user-email">admin@eduverse.ac</p>
                        </div>
                      </div>
                    </td>
                    <td>Administrador</td>
                    <td>Ahora</td>
                    <td><span class="status-badge status-completed">Activo</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        `;
      case 'configuracion':
        return `
          <div class="settings-container">
            <div class="settings-card">
              <h3>Ajustes del Sistema</h3>
              <div class="settings-form">
                <div class="form-group">
                  <label>Nombre del Portal</label>
                  <input type="text" value="EduVerse Portal Universitario" />
                </div>
                <div class="form-group">
                  <label>Correo de Contacto Soporte</label>
                  <input type="email" value="soporte@eduverse.ac" />
                </div>
                <div class="form-group toggle-group">
                  <label class="toggle-switch">
                    <input type="checkbox" checked>
                    <span class="slider round"></span>
                  </label>
                  <span>Permitir registro de nuevos investigadores</span>
                </div>
                <div class="form-group toggle-group">
                  <label class="toggle-switch">
                    <input type="checkbox">
                    <span class="slider round"></span>
                  </label>
                  <span>Modo de mantenimiento</span>
                </div>
                <button class="btn-primary-large" style="width: auto; padding: 0.5rem 1.5rem; margin-top: 1rem;">Guardar Cambios</button>
              </div>
            </div>
          </div>
        `;
      default: return ``;
    }
  };

  const getHeaderTitle = () => {
    switch(currentView) {
      case 'dashboard': return { title: 'Dashboard', desc: 'Vista general de los proyectos de la universidad.' };
      case 'proyectos': return { title: 'Proyectos', desc: 'Administra todos los proyectos de investigación.' };
      case 'usuarios': return { title: 'Usuarios', desc: 'Gestiona los accesos y roles del personal.' };
      case 'configuracion': return { title: 'Configuración', desc: 'Ajustes generales del portal.' };
      default: return { title: '', desc: '' };
    }
  };

  const renderApp = () => {
    const { title, desc } = getHeaderTitle();
    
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
            <img src="https://i.pravatar.cc/150?img=5" alt="Admin" class="admin-avatar" />
            <div class="admin-user-info">
              <p class="admin-name">Docente Coordinador</p>
              <p class="admin-role">Super Administrador</p>
            </div>
          </div>
          <nav class="admin-nav">
            <a href="#" class="admin-nav-item ${currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
              <span>Dashboard</span>
            </a>
            <a href="#" class="admin-nav-item ${currentView === 'proyectos' ? 'active' : ''}" data-view="proyectos">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              <span>Repositorio Proyectos</span>
            </a>
            <a href="#" class="admin-nav-item ${currentView === 'usuarios' ? 'active' : ''}" data-view="usuarios">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              <span>Gestión de Roles</span>
            </a>
            <a href="#" class="admin-nav-item ${currentView === 'configuracion' ? 'active' : ''}" data-view="configuracion">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
              <span>Configuración</span>
            </a>
          </nav>
          <div class="admin-logout">
            <a href="/" data-link class="admin-nav-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              <span>Cerrar Sesión</span>
            </a>
          </div>
        </aside>
        
        <!-- Main Content -->
        <main class="admin-main">
          <!-- Top Header -->
          <header class="admin-header shadow-sm">
            <div>
              <h1 class="animate-fade-up">${title}</h1>
              <p class="text-gray animate-fade-up" style="animation-delay: 0.1s;">${desc}</p>
            </div>
            <div class="header-actions">
              <button class="btn-icon header-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg><span class="notification-dot"></span></button>
              <button class="btn-primary" id="btn-crear-proyecto">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Nuevo Proyecto
              </button>
            </div>
          </header>
          
          <!-- Dynamic Content -->
          <div class="admin-content animate-fade-up" style="animation-delay: 0.2s;">
            ${renderViewContent()}
          </div>
        </main>
      </div>

      <!-- Modal Crear Proyecto -->
      <div class="modal-overlay ${isModalOpen ? 'active' : ''}" id="create-modal">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Crear Nuevo Proyecto</h2>
            <button class="btn-icon" id="close-modal"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Nombre del Proyecto</label>
              <input id="project-title" type="text" placeholder="Ej: Laboratorio de IA en VR" />
            </div>
            <div class="form-group" style="display: flex; gap: 1rem;">
              <div style="flex: 1;">
                <label>Líder del Proyecto</label>
                <select class="form-select">
                  <option>Seleccionar Lider...</option>
                  <option>Dr. Carlos Perez</option>
                  <option>Ing. Laura Gomez</option>
                </select>
              </div>
              <div style="flex: 1;">
                <label>Categoría</label>
                <select class="form-select">
                  <option>VR (Realidad Virtual)</option>
                  <option>AR (Realidad Aumentada)</option>
                  <option>MR (Realidad Mixta)</option>
                  <option>3D (Modelado)</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Repositorio GitHub</label>
              <input id="project-github" type="url" placeholder="https://github.com/infelcom/..." />
            </div>
            <div class="form-group">
              <label>Descripción</label>
              <textarea id="project-description" rows="3" placeholder="Breve descripción del proyecto..."></textarea>
            </div>
          </div>
          <p id="project-error" role="alert" style="color: #b42318; margin: 0 1rem 1rem;"></p>
          <div class="modal-footer">
            <button class="btn-outline" id="cancel-modal">Cancelar</button>
            <button class="btn-primary" id="save-modal">Guardar Proyecto</button>
          </div>
        </div>
      </div>
    `;

    const loadProjects = async () => {
      const body = container.querySelector<HTMLTableSectionElement>('#my-projects-body');
      if (!body) return;

      try {
        const projects = await getMyProjects();
        body.innerHTML = projects.length === 0
          ? '<tr><td colspan="5">No tienes proyectos registrados.</td></tr>'
          : projects.map(project => `
              <tr>
                <td>${project.publico.titulo}</td>
                <td>${project.liderId}</td>
                <td><span class="status-badge status-progress">${project.estadoEditorial}</span></td>
                <td>${project.publico.estadoDesarrollo}</td>
                <td><button class="btn-icon text-red" title="Archivar" data-archive="${project.publico.id}">Archivar</button></td>
              </tr>
            `).join('');

        body.querySelectorAll<HTMLButtonElement>('[data-archive]').forEach(button => {
          button.addEventListener('click', async () => {
            button.disabled = true;
            await archiveProject(Number(button.dataset.archive));
            await loadProjects();
          });
        });
      } catch {
        body.innerHTML = '<tr><td colspan="5">Inicia sesión para cargar tus proyectos.</td></tr>';
      }
    };

    // Event Listeners for Nav
    container.querySelectorAll('.admin-nav-item[data-view]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        currentView = (item as HTMLElement).dataset.view || 'dashboard';
        renderApp();
      });
    });

    // Event Listeners for Modal
    const modal = container.querySelector('#create-modal');
    container.querySelector('#btn-crear-proyecto')?.addEventListener('click', () => {
      isModalOpen = true;
      modal?.classList.add('active');
    });
    
    const closeModal = () => {
      isModalOpen = false;
      modal?.classList.remove('active');
    };

    container.querySelector('#close-modal')?.addEventListener('click', closeModal);
    container.querySelector('#cancel-modal')?.addEventListener('click', closeModal);
    container.querySelector('#save-modal')?.addEventListener('click', async () => {
      const title = container.querySelector<HTMLInputElement>('#project-title')!.value.trim();
      const description = container.querySelector<HTMLTextAreaElement>('#project-description')!.value.trim();
      const error = container.querySelector<HTMLParagraphElement>('#project-error')!;

      if (!title) {
        error.textContent = 'El título del proyecto es obligatorio.';
        return;
      }

      try {
        await createProject({
          titulo: title,
          resumen: description || null,
          descripcion: description || null,
          fechaInicio: null,
          fechaFin: null,
          estadoDesarrollo: 'FORMULACION',
          areaTematicaId: null
        });
        closeModal();
        await loadProjects();
      } catch (exception) {
        error.textContent = exception instanceof Error ? exception.message : 'No fue posible crear el proyecto.';
      }
    });
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    if (currentView === 'dashboard') void loadProjects();
  };

  renderApp();
};
