// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, TOKEN_KEY, getMe, readErrorMessage, toProjectViewModel, uploadMedia } from '../api';
import { PLACEHOLDER_COVER } from '../utils';
import { apiProject } from './fixtures';

describe('toProjectViewModel', () => {
  it('mapea los campos del API al modelo de la vista', () => {
    const vm = toProjectViewModel(apiProject());
    expect(vm.title).toBe('Mosasaurus VR-UPTC');
    expect(vm.status).toBe('Finalizado');
    expect(vm.coverImage).toBe('/assets/proyectos/mosasaurus-vr-uptc/portada.jpg');
    expect(vm.features).toEqual(['Mosasaurus a escala real', 'Narración guiada']);
    expect(vm.gallery).toEqual([{ id: '10', url: '/assets/proyectos/mosasaurus-vr-uptc/entorno.jpg', alt: 'Entorno submarino' }]);
    expect(vm.links.map(l => l.icon)).toEqual(['document', 'github']);
    expect(vm.team[0]).toEqual({ id: '2', name: 'Ana Gómez', role: 'Modelador 3D' });
  });

  it('usa la portada por defecto y descarta URLs peligrosas', () => {
    const vm = toProjectViewModel(apiProject({
      imagenPortadaUrl: 'javascript:alert(1)',
      urlManual: null,
      urlGithub: null,
      galeria: [{ id: 1, url: 'javascript:alert(1)', descripcion: null }]
    }));
    expect(vm.coverImage).toBe(PLACEHOLDER_COVER);
    expect(vm.gallery).toEqual([]);
    expect(vm.links).toEqual([]);
  });
});

describe('readErrorMessage', () => {
  it('prioriza el detail de problem+json', () => {
    expect(readErrorMessage(400, JSON.stringify({ title: 'Error de validación', detail: 'Falta el título' }))).toBe('Falta el título');
  });

  it('usa el primer error de campo si no hay detail', () => {
    expect(readErrorMessage(400, JSON.stringify({ errors: { titulo: ['Obligatorio'] } }))).toBe('Obligatorio');
  });

  it('tolera cuerpos que no son JSON', () => {
    expect(readErrorMessage(500, '')).toBe('Error 500');
    expect(readErrorMessage(502, 'Bad gateway')).toBe('Bad gateway');
  });
});

describe('request', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('envía el token y lo elimina si el API responde 401', async () => {
    localStorage.setItem(TOKEN_KEY, 'expirado');
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"detail":"Sesión expirada"}', { status: 401 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getMe()).rejects.toMatchObject({ status: 401, message: 'Sesión expirada' });
    expect((fetchMock.mock.calls[0][1] as RequestInit).headers).toBeInstanceOf(Headers);
    expect(((fetchMock.mock.calls[0][1] as RequestInit).headers as Headers).get('Authorization')).toBe('Bearer expirado');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('no fuerza Content-Type JSON al subir archivos (multipart)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"url":"/uploads/a.jpg","nombreOriginal":"a.jpg","bytes":3}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await uploadMedia(new File(['abc'], 'a.jpg', { type: 'image/jpeg' }));
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(result.url).toBe('/uploads/a.jpg');
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.headers as Headers).has('Content-Type')).toBe(false);
  });

  it('traduce errores de red en un mensaje claro', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const error = await getMe().catch(e => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
  });
});
