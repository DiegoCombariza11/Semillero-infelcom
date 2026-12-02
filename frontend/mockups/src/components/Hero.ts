import type { Project } from '../types/project';
import { escapeHtml } from '../utils';

export const Hero = (project: Project): string => {
  const cover = project.coverImage.replace(/[()]/g, encodeURIComponent);
  return `
    <section class="hero animate-fade-up" data-hud="PROYECTO" style="background-image: url('${escapeHtml(cover)}');">
      <div class="hero-overlay"></div>
      <div class="hero-diagonal-container">
        <div class="stripe-black"></div>
        <div class="stripe-yellow-thick"></div>
        <div class="stripe-yellow-thin"></div>
      </div>
      <div class="hero-container">
        <a href="/#catalogo" class="hero-breadcrumb">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5"></path>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Volver a proyectos
        </a>
        <h1 class="hero-title">${escapeHtml(project.title)}</h1>
        <div class="hero-meta">
          ${project.realityTypes.map(type => `<span class="badge"><span class="badge-label">Tipo:</span> ${escapeHtml(type)}</span>`).join('')}
          <span class="badge badge-status"><span class="badge-label">Estado:</span> ${escapeHtml(project.status)}</span>
          ${project.archived ? '<span class="badge"><span class="badge-label">Archivado</span></span>' : ''}
        </div>
      </div>
    </section>
  `;
};
