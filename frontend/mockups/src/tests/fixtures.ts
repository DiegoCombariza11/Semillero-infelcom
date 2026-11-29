import type { ApiProject } from '../api';

export const apiProject = (overrides: Partial<ApiProject> = {}): ApiProject => ({
  id: 1,
  titulo: 'Mosasaurus VR-UPTC',
  slug: 'mosasaurus-vr-uptc',
  resumen: 'Entorno submarino.',
  descripcion: 'Párrafo uno.\n\nPárrafo dos.',
  estadoDesarrollo: 'FINALIZADO',
  urlGithub: 'https://github.com/infelcom/mosasaurus',
  destacado: true,
  areaTematica: 'Patrimonio',
  tiposRealidad: ['VR'],
  motores: ['Unity'],
  dispositivos: ['Meta Quest 3'],
  equipo: [{ miembroId: 2, nombreCompleto: 'Ana Gómez', rolTecnico: 'Modelador 3D' }],
  archivado: false,
  fechaInicio: null,
  fechaFin: null,
  imagenPortadaUrl: '/assets/proyectos/mosasaurus-vr-uptc/portada.jpg',
  urlManual: '/assets/proyectos/mosasaurus-vr-uptc/manual.pdf',
  publicoObjetivo: 'Público general.',
  caracteristicas: ['Mosasaurus a escala real', 'Narración guiada'],
  orden: 1,
  galeria: [{ id: 10, url: '/assets/proyectos/mosasaurus-vr-uptc/entorno.jpg', descripcion: 'Entorno submarino' }],
  ...overrides
});
