import type { Project } from '../types/project';

export const MainImage = (project: Project): string => {
  return `
    <div class="main-image-container animate-fade-up">
      <img src="${project.coverImage}" alt="${project.title}" class="main-image" />
    </div>
  `;
};
