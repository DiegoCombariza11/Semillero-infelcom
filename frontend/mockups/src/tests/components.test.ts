// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { toProjectViewModel } from '../api';
import { Description } from '../components/Description';
import { Gallery } from '../components/Gallery';
import { Hero } from '../components/Hero';
import { ProjectInfo } from '../components/ProjectInfo';
import { projectCard } from '../pages/Home';
import { apiProject } from './fixtures';

const render = (html: string) => {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host;
};
const XSS = '<img src=x onerror=alert(1)>';

describe('tarjeta del catálogo', () => {
  it('muestra portada, etiquetas y enlace al detalle', () => {
    const card = render(projectCard(apiProject()));
    expect(card.querySelector('a')!.getAttribute('href')).toBe('/proyecto?slug=mosasaurus-vr-uptc');
    expect(card.querySelector('img')!.getAttribute('src')).toBe('/assets/proyectos/mosasaurus-vr-uptc/portada.jpg');
    expect(card.querySelector('.catalog-card-flag')?.textContent).toBe('Destacado');
    expect(card.textContent).toContain('Finalizado');
  });

  it('no interpreta HTML proveniente del API', () => {
    const card = render(projectCard(apiProject({ titulo: XSS, resumen: XSS })));
    expect(card.querySelectorAll('img')).toHaveLength(1);
    expect(card.querySelector('h3')!.textContent).toBe(XSS);
  });
});

describe('detalle del proyecto', () => {
  it('Hero escapa el título y muestra el estado', () => {
    const hero = render(Hero(toProjectViewModel(apiProject({ titulo: XSS }))));
    expect(hero.querySelector('h1')!.textContent).toBe(XSS);
    expect(hero.querySelector('img')).toBeNull();
    expect(hero.textContent).toContain('Finalizado');
  });

  it('Description renderiza párrafos, características y público objetivo', () => {
    const html = render(Description(toProjectViewModel(apiProject())));
    expect(html.querySelectorAll('.description-content p').length).toBeGreaterThanOrEqual(3);
    expect([...html.querySelectorAll('.feature-list li')].map(li => li.textContent)).toEqual(['Mosasaurus a escala real', 'Narración guiada']);
    expect(html.textContent).toContain('¿A quién está dirigido?');
  });

  it('ProjectInfo oculta los datos vacíos', () => {
    const info = render(ProjectInfo(toProjectViewModel(apiProject({ fechaInicio: null, fechaFin: null }))));
    const labels = [...info.querySelectorAll('.sidebar-label')].map(l => l.textContent);
    expect(labels).toEqual(['Estado', 'Área temática', 'Tipo de realidad', 'Motor de desarrollo', 'Dispositivos compatibles']);
  });

  it('Gallery no se muestra sin imágenes y escapa los textos alternativos', () => {
    expect(Gallery(toProjectViewModel(apiProject({ galeria: [] })))).toBe('');
    const gallery = render(Gallery(toProjectViewModel(apiProject({ galeria: [{ id: 1, url: '/a.jpg', descripcion: XSS }] }))));
    expect(gallery.querySelectorAll('.gallery-item img')).toHaveLength(1);
    expect(gallery.querySelector('.gallery-caption')!.textContent).toBe(XSS);
  });
});
