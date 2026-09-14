import type { Project } from '../types/project';

export const Description = (project: Project): string => {
  return `
    <section class="project-description animate-fade-up">
      <h2 class="section-title">
        <span class="title-indicator"></span>
        Descripción
      </h2>
      <div class="description-content">
        ${project.description}
      </div>
    </section>
  `;
};
