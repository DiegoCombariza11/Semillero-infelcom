import type { Project } from '../types/project';
import { escapeHtml } from '../utils';

export const Associations = (project: Project): string => {
  if (!project.associations || project.associations.length === 0) return '';

  const associationsHtml = project.associations.map(assoc => `
    <div class="association-item">
      <div class="association-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
      </div>
      <div class="association-info">
        <span class="association-type">${escapeHtml(assoc.type)}</span>
        <span class="association-name">${escapeHtml(assoc.name)}</span>
      </div>
    </div>
  `).join('');

  return `
    <div class="sidebar-card animate-fade-up">
      <h3 class="sidebar-title">Asociaciones</h3>
      <div class="associations-list">
        ${associationsHtml}
      </div>
    </div>
  `;
};
