// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { DevelopmentTeam } from '../components/DevelopmentTeam';

describe('equipo de desarrollo', () => {
  it('presenta a los cinco integrantes con foto, rol, responsabilidades y contacto', () => {
    const host = document.createElement('div');
    host.innerHTML = DevelopmentTeam();

    const expected = [
      ['Edwin Martínez', 'Scrum Master / Project Manager', 'edwin.martinez04@uptc.edu.co', 'edwin-martinez.jpg'],
      ['Daniel Rodríguez', 'Frontend Developer', 'nestor.rodriguez07@uptc.edu.co', 'daniel-rodriguez.jpg'],
      ['Camilo Niño', 'Backend Developer', 'camilo.nino02@uptc.edu.co', 'camilo-nino.jpg'],
      ['Diego Combariza', 'Database y DevOps', 'diego.combariza@uptc.edu.co', 'diego-combariza.jpg'],
      ['Camilo Rodríguez', 'QA Engineer / Tester', 'camilo.rodriguez21@uptc.edu.co', 'camilo-rodriguez.jpg']
    ];
    const cards = host.querySelectorAll('.developer-card');
    expect(host.querySelector('section')?.id).toBe('equipo-desarrollo');
    expect(cards).toHaveLength(expected.length);

    cards.forEach((card, index) => {
      const [name, role, email, filename] = expected[index];
      const photo = card.querySelector('img')!;
      const path = photo.getAttribute('src')!;
      expect(card.querySelector('h3')?.textContent).toBe(name);
      expect(card.querySelector('.developer-role')?.textContent).toBe(role);
      expect(card.querySelector('.developer-description')?.textContent?.length).toBeGreaterThan(25);
      expect(card.querySelector('a')?.getAttribute('href')).toBe(`mailto:${email}`);
      expect(photo.getAttribute('alt')).toBe(`Retrato de ${name}`);
      expect(path).toBe(`/assets/equipo/${filename}`);
    });
  });
});
