const developers = [
  {
    name: 'Edwin Martínez',
    role: 'Scrum Master / Project Manager',
    description: 'Coordina al equipo, organiza tareas y sprints, y supervisa el avance del proyecto.',
    email: 'edwin.martinez04@uptc.edu.co',
    photo: 'edwin-martinez.jpg'
  },
  {
    name: 'Daniel Rodríguez',
    role: 'Frontend Developer',
    description: 'Desarrolla las vistas, los componentes, la navegación y la conexión con los servicios del backend.',
    email: 'nestor.rodriguez07@uptc.edu.co',
    photo: 'daniel-rodriguez.jpg'
  },
  {
    name: 'Camilo Niño',
    role: 'Backend Developer',
    description: 'Desarrolla la lógica de negocio y las API, incluyendo autenticación, validaciones y datos.',
    email: 'camilo.nino02@uptc.edu.co',
    photo: 'camilo-nino.jpg'
  },
  {
    name: 'Diego Combariza',
    role: 'Database y DevOps',
    description: 'Diseña y administra la base de datos, los ambientes, la infraestructura y el despliegue.',
    email: 'diego.combariza@uptc.edu.co',
    photo: 'diego-combariza.jpg'
  },
  {
    name: 'Camilo Rodríguez',
    role: 'QA Engineer / Tester',
    description: 'Verifica la calidad con pruebas funcionales y técnicas, y valida los requisitos del sistema.',
    email: 'camilo.rodriguez21@uptc.edu.co',
    photo: 'camilo-rodriguez.jpg'
  }
];

export const DevelopmentTeam = (): string => `
  <section id="equipo-desarrollo" class="section section--dark development-team" data-hud="EQUIPO" aria-labelledby="development-team-title">
    <div class="container">
      <div class="section-head">
        <p class="eyebrow">Las personas detrás de la plataforma</p>
        <h2 id="development-team-title">Equipo de desarrollo</h2>
        <p class="development-team-intro lead">Cinco especialidades, una misma plataforma para compartir los proyectos del semillero VR/XR.</p>
      </div>
      <div class="development-team-grid" data-reveal>
        ${developers.map((developer, index) => `
          <article class="developer-card">
            <div class="developer-card-top">
              <span class="developer-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
              <img src="/assets/equipo/${developer.photo}" alt="Retrato de ${developer.name}" width="120" height="120" loading="lazy" />
            </div>
            <div class="developer-card-content">
              <h3>${developer.name}</h3>
              <p class="developer-role">${developer.role}</p>
              <p class="developer-description">${developer.description}</p>
              <a href="mailto:${developer.email}" class="developer-contact" aria-label="Escribir a ${developer.name}">Contactar <span aria-hidden="true">&rarr;</span></a>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  </section>
`;
