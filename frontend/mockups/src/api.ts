import type { Project } from './types/project';
import { DEVELOPMENT_STATUS, PLACEHOLDER_COVER, formatDate, safeUrl } from './utils';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5009/api/v1').replace(/\/$/, '');
export const TOKEN_KEY = 'semillero_token';

export type EstadoDesarrollo = 'FORMULACION' | 'EN_DESARROLLO' | 'FINALIZADO';
export type EstadoEditorial = 'BORRADOR' | 'EN_REVISION' | 'PUBLICADO' | 'RECHAZADO' | 'ARCHIVADO';
export type CatalogType = 'tipos-realidad' | 'motores' | 'dispositivos' | 'areas' | 'roles-tecnicos' | 'programas';

export interface ApiImage {
  id: number;
  url: string;
  descripcion: string | null;
}

export interface ApiProject {
  id: number;
  titulo: string;
  slug: string;
  resumen: string | null;
  descripcion: string | null;
  estadoDesarrollo: EstadoDesarrollo;
  urlGithub: string | null;
  destacado: boolean;
  areaTematica: string | null;
  tiposRealidad: string[];
  motores: string[];
  dispositivos: string[];
  equipo: Array<{ miembroId: number; nombreCompleto: string; rolTecnico: string }>;
  archivado: boolean;
  fechaInicio: string | null;
  fechaFin: string | null;
  imagenPortadaUrl: string | null;
  urlManual: string | null;
  publicoObjetivo: string | null;
  caracteristicas: string[];
  orden: number;
  galeria: ApiImage[];
}

export interface ApiAdminProject {
  publico: ApiProject;
  estadoEditorial: EstadoEditorial;
  liderId: number;
  comentarioRechazo: string | null;
  soloLectura: boolean;
  areaTematicaId: number | null;
  tiposRealidadIds: number[];
  motoresIds: number[];
  dispositivosIds: number[];
  liderNombre: string | null;
}

export interface PagedProjects {
  items: ApiProject[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CatalogItem {
  id: number;
  nombre: string;
  slug: string;
  activo: boolean;
}

export interface PublicMember {
  id: number;
  nombres: string;
  apellidos: string;
  slug: string;
  tipoVinculacion: string;
  programaAcademico: string | null;
  bio: string | null;
  foto: string | null;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiraEnMinutos: number;
}

export interface Me {
  id: number;
  nombres: string;
  apellidos: string;
  correoInstitucional: string;
  esCoordinador: boolean;
}

export interface CreateProjectRequest {
  titulo: string;
  resumen: string | null;
  descripcion: string | null;
  fechaInicio: string | null;
  fechaFin: string | null;
  estadoDesarrollo: EstadoDesarrollo;
  areaTematicaId: number | null;
}

export interface UpdateProjectRequest extends CreateProjectRequest {
  urlGithub: string | null;
  tiposRealidadIds: number[];
  motoresIds: number[];
  dispositivosIds: number[];
  imagenPortadaUrl: string | null;
  urlManual: string | null;
  publicoObjetivo: string | null;
  caracteristicas: string | null;
  galeria: Array<{ url: string; descripcion: string | null }> | null;
}

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Extrae un mensaje legible de una respuesta problem+json del API. */
export const readErrorMessage = (status: number, body: string): string => {
  try {
    const problem = JSON.parse(body) as { detail?: string; title?: string; errors?: Record<string, string[]> };
    const fieldErrors = problem.errors ? Object.values(problem.errors).flat() : [];
    return problem.detail || fieldErrors[0] || problem.title || `Error ${status}`;
  } catch {
    return body || `Error ${status}`;
  }
};

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'No fue posible conectar con el servidor. Verifica que el API esté en ejecución.');
  }
  if (!response.ok) {
    if (response.status === 401 && token) localStorage.removeItem(TOKEN_KEY);
    const message = response.status === 401 && !token
      ? 'Debes iniciar sesión.'
      : readErrorMessage(response.status, await response.text());
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
};

const post = <T = void>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });
const put = <T = void>(path: string, body: unknown) =>
  request<T>(path, { method: 'PUT', body: JSON.stringify(body) });

// --- Público ---
export const listProjects = (params: Record<string, string | number | undefined> = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value));
  });
  const qs = query.toString();
  return request<PagedProjects>(`/proyectos${qs ? `?${qs}` : ''}`);
};
export const getProject = (slug: string) => request<ApiProject>(`/proyectos/${encodeURIComponent(slug)}`);
export const listCatalog = (type: CatalogType) => request<CatalogItem[]>(`/catalogos/${type}`);
export const listMembers = () => request<{ items: PublicMember[] }>('/miembros?pageSize=12');

// --- Sesión ---
export const login = (correo: string, password: string) => post<LoginResponse>('/auth/login', { correo, password });
export const getMe = () => request<Me>('/auth/me');
export const isLoggedIn = () => Boolean(localStorage.getItem(TOKEN_KEY));
export const logout = () => localStorage.removeItem(TOKEN_KEY);

// --- Gestión de proyectos ---
export const getMyProjects = () => request<ApiAdminProject[]>('/me/proyectos');
export const listAdminProjects = () => request<ApiAdminProject[]>('/admin/proyectos');
export const getAdminProject = (id: number) => request<ApiAdminProject>(`/admin/proyectos/${id}`);
export const listModeration = () => request<ApiAdminProject[]>('/admin/moderacion/proyectos');
export const createProject = (payload: CreateProjectRequest) => post<ApiAdminProject>('/proyectos', payload);
export const updateProject = (id: number, payload: UpdateProjectRequest) => put(`/proyectos/${id}`, payload);
export const updatePresentation = (id: number, destacado: boolean, orden: number) =>
  put(`/admin/proyectos/${id}/presentacion`, { destacado, orden });
export const publishProject = (id: number) => post(`/admin/proyectos/${id}/publicar`);
export const submitForReview = (id: number) => post(`/proyectos/${id}/enviar-revision`);
export const approveProject = (id: number) => post(`/proyectos/${id}/aprobar`);
export const rejectProject = (id: number, comentario: string) => post(`/proyectos/${id}/rechazar`, { comentario });
export const archiveProject = (id: number) => post(`/proyectos/${id}/archivar`);
export const unarchiveProject = (id: number) => post(`/proyectos/${id}/desarchivar`);
export const deleteProject = (id: number) => request<void>(`/admin/proyectos/${id}`, { method: 'DELETE' });

// --- Gestión de investigadores (coordinador) ---
export interface AdminMember {
  id: number;
  nombres: string;
  apellidos: string;
  slug: string;
  correoInstitucional: string;
  tipoVinculacion: string;
  estado: string;
  programaAcademico: string | null;
  bio: string | null;
  foto: string | null;
  mostrarCorreo: boolean;
  esCoordinador: boolean;
  eliminado: boolean;
}

export interface SaveMemberRequest {
  nombres: string;
  apellidos: string;
  correoInstitucional: string;
  tipoVinculacion: string;
  programaAcademico: string | null;
  bio: string | null;
  foto: string | null;
  mostrarCorreo: boolean;
}

export const listAdminMembers = (includeDeleted = false) =>
  request<{ items: AdminMember[] }>(`/admin/miembros?incluirEliminados=${includeDeleted}`);
export const createMember = (payload: SaveMemberRequest) => post<AdminMember>('/admin/miembros', payload);
export const updateMember = (id: number, payload: SaveMemberRequest) => put(`/admin/miembros/${id}`, payload);
export const deleteMember = (id: number) => request<void>(`/admin/miembros/${id}`, { method: 'DELETE' });
export const restoreMember = (id: number) => post(`/admin/miembros/${id}/restaurar`);

export const uploadMedia = (file: File) => {
  const form = new FormData();
  form.append('archivo', file);
  return request<{ url: string; nombreOriginal: string; bytes: number }>('/media', { method: 'POST', body: form });
};

export const toProjectViewModel = (project: ApiProject): Project => {
  const links: Project['links'] = [];
  if (project.urlManual) links.push({ label: 'Manual de usuario', description: 'Descargar PDF', url: project.urlManual, icon: 'document' });
  if (project.urlGithub) links.push({ label: 'Repositorio', description: 'Código en GitHub', url: project.urlGithub, icon: 'github' });

  return {
    id: String(project.id),
    slug: project.slug,
    title: project.titulo,
    summary: project.resumen ?? '',
    status: DEVELOPMENT_STATUS[project.estadoDesarrollo] ?? project.estadoDesarrollo,
    description: project.descripcion ?? project.resumen ?? '',
    audience: project.publicoObjetivo ?? '',
    features: project.caracteristicas ?? [],
    startDate: formatDate(project.fechaInicio),
    endDate: formatDate(project.fechaFin),
    researchLine: project.areaTematica ?? '',
    coverImage: safeUrl(project.imagenPortadaUrl) || PLACEHOLDER_COVER,
    realityTypes: project.tiposRealidad,
    engines: project.motores,
    devices: project.dispositivos,
    archived: project.archivado,
    gallery: (project.galeria ?? []).map(image => ({
      id: String(image.id),
      url: safeUrl(image.url),
      alt: image.descripcion ?? project.titulo
    })).filter(image => image.url),
    links: links.map(link => ({ ...link, url: safeUrl(link.url) })).filter(link => link.url),
    team: project.equipo.map(member => ({
      id: String(member.miembroId),
      name: member.nombreCompleto,
      role: member.rolTecnico
    })),
    // Tipo de realidad y área ya se muestran en la ficha técnica; aquí van otras asociaciones
    // (líneas de investigación, convenios) cuando el API las exponga.
    associations: [],
    results: []
  };
};
