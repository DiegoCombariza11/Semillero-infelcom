export interface ProjectLink {
  label: string;
  description: string;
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
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: string;
  description: string;
  audience: string;
  features: string[];
  startDate: string;
  endDate: string;
  researchLine: string;
  coverImage: string;
  realityTypes: string[];
  engines: string[];
  devices: string[];
  archived: boolean;
  gallery: GalleryItem[];
  links: ProjectLink[];
  team: TeamMember[];
  associations: Association[];
  results: Result[];
}
