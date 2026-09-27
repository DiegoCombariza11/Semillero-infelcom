import type { Project } from '../types/project';

export const projectMock: Project = {
  id: '1',
  title: 'Sistema de Realidad Aumentada para el Entrenamiento en Entornos Industriales',
  code: '2024-0123',
  status: 'En ejecución',
  description: `
    <p>Este proyecto de investigación busca desarrollar un sistema inmersivo basado en realidad aumentada (RA) para capacitar a operarios en entornos industriales de alto riesgo. La herramienta reduce la necesidad de entrenamientos físicos costosos y peligrosos, simulando maquinaria compleja mediante dispositivos móviles y gafas inteligentes.</p>
    <p>La metodología se basa en un diseño iterativo centrado en el usuario, colaborando directamente con industrias manufactureras de la región de Boyacá. A través del uso de tecnologías de punta, se espera no solo disminuir los accidentes laborales sino también aumentar la eficiencia en la curva de aprendizaje del personal técnico.</p>
  `,
  startDate: '15 de enero de 2024',
  endDate: '15 de diciembre de 2025',
  researchLine: 'Telecomunicaciones y Redes',
  funding: 'UPTC - Convocatoria Interna',
  coverImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80',
  gallery: [
    { id: 'g1', url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', alt: 'Pruebas de realidad aumentada' },
    { id: 'g2', url: 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', alt: 'Desarrollo de interfaces inmersivas' },
    { id: 'g3', url: 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', alt: 'Entrenamiento en maquinaria industrial' },
    { id: 'g4', url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', alt: 'Validación en laboratorio' },
  ],
  links: [
    { label: 'Ver repositorio', url: '#', icon: 'github' },
    { label: 'Probar aplicación', url: '#', icon: 'demo' },
    { label: 'Ver guía técnica', url: '#', icon: 'document' },
  ],
  team: [
    { id: 't1', name: 'Daniel Rodríguez', role: 'Investigador Principal', email: 'daniel.rodriguez@uptc.edu.co', avatar: 'https://i.pravatar.cc/150?u=daniel' },
    { id: 't2', name: 'Laura Gómez', role: 'Coinvestigadora', email: 'laura.gomez@uptc.edu.co', avatar: 'https://i.pravatar.cc/150?u=laura' },
    { id: 't3', name: 'Camilo Torres', role: 'Estudiante de apoyo', email: 'camilo.torres@uptc.edu.co', avatar: 'https://i.pravatar.cc/150?u=camilo' },
  ],
  associations: [
    { id: 'a1', type: 'Línea de Telecomunicaciones', name: 'Telecomunicaciones y Redes' },
    { id: 'a2', type: 'Semillero de Investigación', name: 'Sistemas Inteligentes' },
    { id: 'a3', type: 'Línea de Ciberseguridad', name: 'Ciberseguridad y Privacidad' },
  ],
  results: [
    { id: 'r1', type: 'Publicaciones', title: 'Evaluación de interfaces inmersivas en la industria manufacturera', summary: 'Estudio de caso sobre la adopción de RA en plantas locales.', date: 'Octubre 2024', url: '#', doi: '10.1234/uptc.2024' },
    { id: 'r2', type: 'Software', title: 'Motor de renderizado AR-Core Industrial', summary: 'Librería base para el desarrollo rápido de entornos virtuales.', date: 'Agosto 2024', url: '#' },
    { id: 'r3', type: 'Ponencias', title: 'Impacto de la simulación en la reducción de riesgos laborales', summary: 'Presentación en el congreso internacional de tecnologías aplicadas.', date: 'Noviembre 2024', url: '#' },
  ]
};
