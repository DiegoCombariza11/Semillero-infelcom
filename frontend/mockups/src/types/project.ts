export interface ProjectLink {
  label: string;
  url: string;
  icon: 'github' | 'demo' | 'document';
}

export interface GalleryItem {
  id: string;
  url: string;
  alt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
}

export interface Association {
  id: string;
  type: string;
  name: string;
}

export interface Result {
  id: string;
  type: 'Publicaciones' | 'Software' | 'Ponencias';
  title: string;
  summary: string;
  date: string;
  url: string;
  doi?: string;
  source?: string;
}

export interface Project {
  id: string;
  title: string;
  code: string;
  status: 'CREADO' | 'EN_PROGRESO' | 'PUBLICADO' | 'EN_PAUSA' | 'COMPLETADO' | string;
  description: string;
  startDate: string;
  endDate: string;
  researchLine: string;
  funding: string;
  coverImage: string;
  gallery: GalleryItem[];
  links: ProjectLink[];
  team: TeamMember[];
  associations: Association[];
  results: Result[];
}
