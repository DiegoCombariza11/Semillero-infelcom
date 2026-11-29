import { describe, expect, it } from 'vitest';
import { apiOrigin, escapeHtml, formatDate, paragraphs, safeUrl } from '../utils';

describe('escapeHtml', () => {
  it('escapa los caracteres peligrosos de HTML', () => {
    expect(escapeHtml(`<img src=x onerror="alert('x')">&`))
      .toBe('&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;');
  });

  it('convierte null/undefined en cadena vacía', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
  });
});

describe('safeUrl', () => {
  it('acepta rutas del propio frontend', () => {
    expect(safeUrl('/assets/proyectos/x/portada.jpg')).toBe('/assets/proyectos/x/portada.jpg');
  });

  it('resuelve los archivos subidos contra el origen del API', () => {
    expect(safeUrl('/uploads/abc.jpg')).toBe(`${apiOrigin}/uploads/abc.jpg`);
  });

  it('acepta enlaces http(s)', () => {
    expect(safeUrl('https://github.com/infelcom/repo')).toBe('https://github.com/infelcom/repo');
  });

  it.each(['javascript:alert(1)', 'data:text/html,<script>', '//evil.com/x.png', 'vbscript:msgbox', '', null])(
    'rechaza %s', value => {
      expect(safeUrl(value)).toBe('');
    });
});

describe('paragraphs', () => {
  it('separa párrafos por línea en blanco y escapa el contenido', () => {
    expect(paragraphs('Uno <b>\n\nDos')).toBe('<p>Uno &lt;b&gt;</p><p>Dos</p>');
  });

  it('devuelve vacío sin texto', () => {
    expect(paragraphs(null)).toBe('');
  });
});

describe('formatDate', () => {
  it('formatea fechas ISO en español', () => {
    expect(formatDate('2025-04-05')).toContain('2025');
    expect(formatDate('2025-04-05')).toContain('abril');
  });

  it('ignora valores vacíos o inválidos', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('no-es-fecha')).toBe('');
  });
});
