import type { Project } from '../types/project';
import { escapeHtml } from '../utils';

export const Team = (project: Project): string => {
  if (!project.team || project.team.length === 0) return '';

  const teamHtml = project.team.map(member => `
    <div class="team-member-card">
      <div class="team-avatar team-avatar-initials" aria-hidden="true">${escapeHtml(member.name.charAt(0))}</div>
      <div class="team-info">
        <h4 class="team-name">${escapeHtml(member.name)}</h4>
        <p class="team-role">${escapeHtml(member.role)}</p>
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
