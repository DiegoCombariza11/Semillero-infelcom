const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

/** Escapa texto antes de interpolarlo en plantillas HTML (contenido y atributos). */
export const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, char => HTML_ESCAPES[char]);

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5009/api/v1').replace(/\/$/, '');
export const apiOrigin = new URL(apiBase).origin;

/**
 * Devuelve una URL apta para href/src o '' si es peligrosa. Los archivos subidos por el
 * panel viven en el backend (/uploads/...), así que se resuelven contra el origen del API;
 * el resto de rutas relativas (/assets/...) pertenecen al propio frontend.
 */
export const safeUrl = (url: string | null | undefined): string => {
  const value = (url ?? '').trim();
  if (!value) return '';
  if (value.startsWith('/uploads/')) return `${apiOrigin}${value}`;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
};

/** Convierte texto plano con párrafos separados por líneas en blanco en <p> escapados. */
export const paragraphs = (text: string | null | undefined): string =>
  (text ?? '')
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');

export const DEVELOPMENT_STATUS: Record<string, string> = {
  FORMULACION: 'En formulación',
  EN_DESARROLLO: 'En desarrollo',
  FINALIZADO: 'Finalizado'
};

export const MEMBER_LINK_TYPE: Record<string, string> = {
  DOCENTE: 'Docente',
  ESTUDIANTE_PREGRADO: 'Estudiante de pregrado',
  ESTUDIANTE_POSGRADO: 'Estudiante de posgrado',
  EGRESADO: 'Egresado'
};

export const EDITORIAL_STATUS: Record<string, string> = {
  BORRADOR: 'Borrador',
  EN_REVISION: 'En revisión',
  PUBLICADO: 'Publicado',
  RECHAZADO: 'Rechazado',
  ARCHIVADO: 'Archivado'
};

export const formatDate = (isoDate: string | null | undefined): string => {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const PLACEHOLDER_COVER = '/assets/hero.jpg';
