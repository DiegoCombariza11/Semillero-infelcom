import type { Project } from '../types/project';

export const Team = (project: Project): string => {
  if (!project.team || project.team.length === 0) return '';

  const teamHtml = project.team.map(member => `
    <div class="team-member-card">
      <img src="${member.avatar}" alt="${member.name}" class="team-avatar" />
      <div class="team-info">
        <h4 class="team-name">${member.name}</h4>
        <p class="team-role">${member.role}</p>
        <p class="team-email">${member.email}</p>
      </div>
    </div>
  `).join('');

  return `
    <div class="sidebar-card animate-fade-up">
      <h3 class="sidebar-title">Equipo de trabajo</h3>
      <div class="team-list">
        ${teamHtml}
      </div>
    </div>
  `;
};
