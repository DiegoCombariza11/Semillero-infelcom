import type { Project } from './types/project';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5009/api/v1').replace(/\/$/, '');

export interface ApiProject {
  id: number;
  titulo: string;
  slug: string;
  resumen: string | null;
  descripcion: string | null;
  estadoDesarrollo: string;
  urlGithub: string | null;
  destacado: boolean;
  areaTematica: string | null;
  tiposRealidad: string[];
  motores: string[];
  dispositivos: string[];
  equipo: Array<{ miembroId: number; nombreCompleto: string; rolTecnico: string }>;
  archivado: boolean;
}

export interface PagedProjects {
  items: ApiProject[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiraEnMinutos: number;
}

export interface CreateProjectRequest {
  titulo: string;
  resumen: string | null;
  descripcion: string | null;
  fechaInicio: string | null;
  fechaFin: string | null;
  estadoDesarrollo: string;
  areaTematicaId: number | null;
}

export interface UpdateProjectRequest extends CreateProjectRequest {
  urlGithub: string | null;
  tiposRealidadIds: number[];
  motoresIds: number[];
  dispositivosIds: number[];
}

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const token = localStorage.getItem('semillero_token');
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `API error ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
};

export const listProjects = (query = '') => request<PagedProjects>(`/proyectos${query}`);

export const getProject = (slug: string) => request<ApiProject>(`/proyectos/${encodeURIComponent(slug)}`);

export const login = (correo: string, password: string) =>
  request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, password })
  });

export const getMyProjects = () => request<Array<{ publico: ApiProject; estadoEditorial: string; liderId: number }>>('/me/proyectos');

export const createProject = (payload: CreateProjectRequest) =>
  request<unknown>('/proyectos', { method: 'POST', body: JSON.stringify(payload) });

export const updateProject = (id: number, payload: UpdateProjectRequest) =>
  request<void>(`/proyectos/${id}`, { method: 'PUT', body: JSON.stringify(payload) });

export const archiveProject = (id: number) =>
  request<void>(`/proyectos/${id}/archivar`, { method: 'POST' });

export const toProjectViewModel = (project: ApiProject): Project => ({
  id: String(project.id),
  title: project.titulo,
  code: project.slug,
  status: project.estadoDesarrollo,
  description: project.descripcion ?? project.resumen ?? '',
  startDate: '',
  endDate: '',
  researchLine: project.areaTematica ?? '',
  funding: '',
  coverImage: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1200&q=80',
  gallery: [],
  links: project.urlGithub ? [{ label: 'Ver repositorio', url: project.urlGithub, icon: 'github' }] : [],
  team: project.equipo.map(member => ({
    id: String(member.miembroId),
    name: member.nombreCompleto,
    role: member.rolTecnico,
    email: '',
    avatar: ''
  })),
  associations: project.tiposRealidad.map((name, index) => ({ id: String(index), type: 'Tipo de realidad', name })),
  results: []
});