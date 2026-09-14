export const Hero = (): string => {
  return `
    <section class="hero animate-fade-up">
      <div class="hero-overlay"></div>
      <div class="hero-diagonal-container">
        <div class="stripe-black"></div>
        <div class="stripe-yellow-thick"></div>
        <div class="stripe-yellow-thin"></div>
      </div>
      <div class="hero-container">
        <a href="#" class="hero-breadcrumb">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5"></path>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Volver a proyectos
        </a>
        <h1 class="hero-title">Sistema de Realidad Aumentada para el Entrenamiento en Entornos Industriales</h1>
        <div class="hero-meta">
          <span class="badge"><span class="badge-label">Código SGI:</span> 2024-0123</span>
          <span class="badge badge-status"><span class="badge-label">Estado:</span> En ejecución</span>
        </div>
      </div>
    </section>
  `;
};
