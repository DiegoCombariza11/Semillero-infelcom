import type { Project } from '../types/project';
import { escapeHtml, paragraphs } from '../utils';

export const Description = (project: Project): string => `
    <section class="project-description animate-fade-up">
      <h2 class="section-title">
        <span class="title-indicator"></span>
        Descripción
      </h2>
      <div class="description-content">
        ${project.summary ? `<p class="description-lead">${escapeHtml(project.summary)}</p>` : ''}
        ${project.description && project.description !== project.summary ? paragraphs(project.description) : ''}
      </div>
    </section>
    ${project.features.length ? `
    <section class="project-description animate-fade-up">
      <h2 class="section-title">
        <span class="title-indicator"></span>
        Características
      </h2>
      <ul class="feature-list">
        ${project.features.map(feature => `<li>${escapeHtml(feature)}</li>`).join('')}
      </ul>
    </section>` : ''}
    ${project.audience ? `
    <section class="project-description animate-fade-up">
      <h2 class="section-title">
        <span class="title-indicator"></span>
        ¿A quién está dirigido?
      </h2>
      <div class="description-content">${paragraphs(project.audience)}</div>
    </section>` : ''}
  `;
