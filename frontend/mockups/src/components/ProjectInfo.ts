import type { Project } from '../types/project';

export const ProjectInfo = (project: Project): string => {
  return `
    <div class="sidebar-card animate-fade-up">
      <h3 class="sidebar-title">Información del proyecto</h3>
      <div class="sidebar-grid">
        
        <div class="sidebar-item">
          <div class="sidebar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <div class="sidebar-item-content">
            <span class="sidebar-label">Código SGI</span>
            <span class="sidebar-value">${project.code}</span>
          </div>
        </div>

        <div class="sidebar-item">
          <div class="sidebar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <div class="sidebar-item-content">
            <span class="sidebar-label">Fecha de inicio</span>
            <span class="sidebar-value">${project.startDate}</span>
          </div>
        </div>

        <div class="sidebar-item">
          <div class="sidebar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          </div>
          <div class="sidebar-item-content">
            <span class="sidebar-label">Fecha de finalización</span>
            <span class="sidebar-value">${project.endDate}</span>
          </div>
        </div>

        <div class="sidebar-item">
          <div class="sidebar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div class="sidebar-item-content">
            <span class="sidebar-label">Estado</span>
            <span class="sidebar-value status-active">● ${project.status}</span>
          </div>
        </div>

        <div class="sidebar-item">
          <div class="sidebar-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <div class="sidebar-item-content">
            <span class="sidebar-label">Financiación</span>
            <span class="sidebar-value">${project.funding}</span>
          </div>
        </div>

      </div>
    </div>
  `;
};
