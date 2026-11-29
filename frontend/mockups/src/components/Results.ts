import type { Project, Result } from '../types/project';
import { escapeHtml, safeUrl } from '../utils';

export const Results = (project: Project): string => {
  if (!project.results || project.results.length === 0) return '';

  return `
    <section class="project-results animate-fade-up">
      <h2 class="section-title">
        <span class="title-indicator"></span>
        Resultados y Publicaciones
      </h2>
      
      <div class="results-filters">
        <button class="filter-btn active" data-filter="Todos">Todos</button>
        <button class="filter-btn" data-filter="Publicaciones">Publicaciones</button>
        <button class="filter-btn" data-filter="Software">Software</button>
        <button class="filter-btn" data-filter="Ponencias">Ponencias</button>
      </div>

      <div class="results-card-grid" id="results-container">
        <!-- Rendered via JS -->
      </div>
    </section>
  `;
};

const renderResultCards = (results: Result[], container: HTMLElement) => {
  if (results.length === 0) {
    container.innerHTML = '<p class="no-results">No hay resultados para esta categoría.</p>';
    return;
  }

  container.innerHTML = results.map(result => `
    <div class="result-card animate-fade-up">
      <div class="result-header">
        <span class="result-type result-type-${result.type.toLowerCase()}">${escapeHtml(result.type)}</span>
        <span class="result-date">${escapeHtml(result.date)}</span>
      </div>
      <h4 class="result-title">${escapeHtml(result.title)}</h4>
      <p class="result-summary">${escapeHtml(result.summary)}</p>
      <div class="result-footer">
        ${result.doi ? `<span class="result-doi">DOI: ${escapeHtml(result.doi)}</span>` : ''}
        <a href="${escapeHtml(safeUrl(result.url))}" class="result-link">
          Ver detalles
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </a>
      </div>
    </div>
  `).join('');
};

export const initResultsFilter = (project: Project) => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const resultsContainer = document.getElementById('results-container');

  if (!resultsContainer) return;

  // Initial render
  renderResultCards(project.results, resultsContainer);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.target as HTMLButtonElement;
      const filterValue = target.getAttribute('data-filter') || 'Todos';

      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      target.classList.add('active');

      // Filter logic
      const filteredResults = filterValue === 'Todos' 
        ? project.results 
        : project.results.filter(r => r.type === filterValue);

      // Render new cards
      renderResultCards(filteredResults, resultsContainer);
    });
  });
};
