import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { listProjects } from '../api'

export const renderHome = (container: HTMLDivElement) => {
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
          <div class="filtros" style="display: flex; gap: 1rem;">
            <input type="text" placeholder="Buscar proyecto..." style="padding: 0.6rem; border: 1px solid var(--border); border-radius: 4px; outline: none; width: 200px;" />
            <select style="padding: 0.6rem; border: 1px solid var(--border); border-radius: 4px; outline: none; background: white;">
              <option value="todos">Todas las categorías</option>
              <option value="vr">Realidad Virtual (VR)</option>
              <option value="ar">Realidad Aumentada (AR)</option>
              <option value="mr">Realidad Mixta (MR)</option>
              <option value="3d">Modelado 3D</option>
            </select>
          </div>
        </div>

        <!-- Grid de Proyectos -->
        <div id="api-projects" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 2rem;">
          <!-- Card Proyecto 1 -->
          <a href="/proyecto" data-link style="text-decoration: none; color: inherit;">
            <div class="project-card" style="border: 1px solid var(--border); border-radius: 8px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; background: var(--uptc-white); box-shadow: 0 2px 4px rgba(0,0,0,0.04);">
              <img src="https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=600&q=80" alt="VR Project" style="width: 100%; height: 220px; object-fit: cover;" />
              <div style="padding: 1.5rem;">
                <span style="background: rgba(244,196,0,0.2); color: var(--uptc-gold-dark); padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">VR</span>
                <h3 style="margin: 0.8rem 0; color: var(--uptc-dark);">Simulador Quirúrgico Inmersivo</h3>
                <p style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 1rem;">Entrenamiento médico en entornos de realidad virtual para estudiantes de medicina de la UPTC.</p>
                <span style="color: var(--info); font-weight: 600; font-size: 0.9rem;">Ver código y detalles &rarr;</span>
              </div>
            </div>
          </a>

          <!-- Card Proyecto 2 -->
          <a href="/proyecto" data-link style="text-decoration: none; color: inherit;">
            <div class="project-card" style="border: 1px solid var(--border); border-radius: 8px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; background: var(--uptc-white); box-shadow: 0 2px 4px rgba(0,0,0,0.04);">
              <img src="https://images.unsplash.com/photo-1617802690992-15d93263d3a9?auto=format&fit=crop&w=600&q=80" alt="AR Project" style="width: 100%; height: 220px; object-fit: cover;" />
              <div style="padding: 1.5rem;">
                <span style="background: rgba(37,99,235,0.1); color: var(--info); padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">AR</span>
                <h3 style="margin: 0.8rem 0; color: var(--uptc-dark);">Museo Interactivo UPTC</h3>
                <p style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 1rem;">Aplicación móvil de Realidad Aumentada para la visualización de piezas históricas arqueológicas.</p>
                <span style="color: var(--info); font-weight: 600; font-size: 0.9rem;">Ver código y detalles &rarr;</span>
              </div>
            </div>
          </a>
        </div>
      </section>

      <!-- Investigadores -->
      <section id="investigadores" style="padding: 4rem 2rem; background: var(--gray-50);">
        <div style="max-width: 1200px; margin: 0 auto; text-align: center;">
          <h2 style="font-size: 2.5rem; color: var(--uptc-black); margin-bottom: 2rem;">Nuestro Equipo de Investigadores</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2rem;">
            <!-- Miembro 1 -->
            <div style="background: var(--uptc-white); padding: 2rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-align: center;">
              <img src="https://i.pravatar.cc/150?img=11" alt="Investigador" style="width: 100px; height: 100px; border-radius: 50%; margin-bottom: 1rem; border: 3px solid var(--uptc-gold);" />
              <h4 style="color: var(--uptc-dark); margin-bottom: 0.2rem;">Dr. Carlos Pérez</h4>
              <p style="color: var(--uptc-gold-dark); font-size: 0.9rem; font-weight: bold;">Docente Coordinador</p>
            </div>
            <!-- Miembro 2 -->
            <div style="background: var(--uptc-white); padding: 2rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-align: center;">
              <img src="https://i.pravatar.cc/150?img=5" alt="Investigador" style="width: 100px; height: 100px; border-radius: 50%; margin-bottom: 1rem; border: 3px solid var(--border);" />
              <h4 style="color: var(--uptc-dark); margin-bottom: 0.2rem;">Ing. Laura Gómez</h4>
              <p style="color: var(--text-secondary); font-size: 0.9rem;">Investigadora VR</p>
            </div>
            <!-- Miembro 3 -->
            <div style="background: var(--uptc-white); padding: 2rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-align: center;">
              <img src="https://i.pravatar.cc/150?img=12" alt="Estudiante" style="width: 100px; height: 100px; border-radius: 50%; margin-bottom: 1rem; border: 3px solid var(--border);" />
              <h4 style="color: var(--uptc-dark); margin-bottom: 0.2rem;">Daniel Silva</h4>
              <p style="color: var(--text-secondary); font-size: 0.9rem;">Integrante del Semillero</p>
            </div>
          </div>
        </div>
      </section>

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
          <form style="display: flex; flex-direction: column; gap: 1rem; text-align: left;">
            <input type="text" placeholder="Nombre completo" style="padding: 0.8rem; border-radius: 4px; border: none; outline: none; background: rgba(255,255,255,0.1); color: white;" />
            <input type="email" placeholder="Correo electrónico institucional" style="padding: 0.8rem; border-radius: 4px; border: none; outline: none; background: rgba(255,255,255,0.1); color: white;" />
            <textarea rows="4" placeholder="Mensaje..." style="padding: 0.8rem; border-radius: 4px; border: none; outline: none; background: rgba(255,255,255,0.1); color: white; resize: vertical;"></textarea>
            <button type="button" style="background: var(--uptc-gold); color: var(--uptc-black); padding: 0.8rem; border-radius: 4px; font-weight: bold; font-size: 1rem; margin-top: 0.5rem;">Enviar Mensaje</button>
          </form>
        </div>
      </section>
    </main>
    ${Footer()}
  `;

  const projectsContainer = document.querySelector<HTMLDivElement>('#api-projects');
  if (!projectsContainer) return;

  listProjects()
    .then(result => {
      projectsContainer.innerHTML = result.items.length === 0
        ? '<p>No hay proyectos publicados todavía.</p>'
        : result.items.map(project => `
            <a href="/proyecto?slug=${encodeURIComponent(project.slug)}" data-link style="text-decoration: none; color: inherit;">
              <div class="project-card">
                <div style="padding: 1.5rem;">
                  <span class="status-badge status-progress">${project.estadoDesarrollo}</span>
                  <h3>${project.titulo}</h3>
                  <p>${project.resumen ?? ''}</p>
                  <span style="color: var(--info); font-weight: 600;">Ver detalles →</span>
                </div>
              </div>
            </a>
          `).join('');
    })
    .catch(() => {
      projectsContainer.innerHTML = '<p>No fue posible cargar los proyectos desde la API.</p>';
    });
};
