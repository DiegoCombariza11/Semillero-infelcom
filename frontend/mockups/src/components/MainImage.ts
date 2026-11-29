import type { Project } from '../types/project';
import { escapeHtml } from '../utils';

export const MainImage = (project: Project): string => `
    <div class="main-image-container animate-fade-up">
      <img src="${escapeHtml(project.coverImage)}" alt="${escapeHtml(project.title)}" class="main-image" />
    </div>
  `;
