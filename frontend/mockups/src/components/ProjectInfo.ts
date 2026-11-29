import type { Project } from '../types/project';
import { escapeHtml } from '../utils';

const ICONS = {
  status: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>',
  area: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>',
  reality: '<path d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-4l-2-3h-4l-2 3H4a2 2 0 0 1-2-2z"></path>',
  engine: '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>',
  device: '<rect x="2" y="7" width="20" height="10" rx="3"></rect><circle cx="8" cy="12" r="1.5"></circle><circle cx="16" cy="12" r="1.5"></circle>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>'
};

const item = (icon: keyof typeof ICONS, label: string, value: string, extraClass = '') => value ? `
        <div class="sidebar-item">
          <div class="sidebar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg>
          </div>
          <div class="sidebar-item-content">
            <span class="sidebar-label">${label}</span>
            <span class="sidebar-value ${extraClass}">${escapeHtml(value)}</span>
          </div>
        </div>` : '';

export const ProjectInfo = (project: Project): string => `
    <div class="sidebar-card animate-fade-up">
      <h3 class="sidebar-title">Ficha técnica</h3>
      <div class="sidebar-grid">
        ${item('status', 'Estado', `● ${project.status}`, 'status-active')}
        ${item('area', 'Área temática', project.researchLine)}
        ${item('reality', 'Tipo de realidad', project.realityTypes.join(', '))}
        ${item('engine', 'Motor de desarrollo', project.engines.join(', '))}
        ${item('device', 'Dispositivos compatibles', project.devices.join(', '))}
        ${item('calendar', 'Fecha de inicio', project.startDate)}
        ${item('calendar', 'Fecha de finalización', project.endDate)}
      </div>
    </div>
  `;
