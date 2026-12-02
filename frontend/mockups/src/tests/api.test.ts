// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError, TOKEN_KEY, createMember, deleteMember, getMe, listAdminMembers, readErrorMessage,
  restoreMember, toProjectViewModel, updateMember, uploadMedia
} from '../api';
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

describe('api de investigadores (admin)', () => {
  const payload = {
    nombres: 'Nuevo', apellidos: 'Investigador', correoInstitucional: 'nuevo@uptc.edu.co',
    tipoVinculacion: 'DOCENTE', programaAcademico: 'Ingeniería de Sistemas',
    bio: 'Bio', foto: '/uploads/f.jpg', mostrarCorreo: true
  };
  const okResponse = () => new Response('{"items":[]}', { status: 200 });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  const lastCall = (fetchMock: ReturnType<typeof vi.fn>) => {
    const [url, init] = fetchMock.mock.calls.at(-1)! as [string, RequestInit];
    return { url, init };
  };

  it('listAdminMembers pide la lista sin eliminados por defecto', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse());
    vi.stubGlobal('fetch', fetchMock);
    await listAdminMembers();
    const { url, init } = lastCall(fetchMock);
    expect(url).toContain('/admin/miembros?incluirEliminados=false');
    expect(init.method ?? 'GET').toBe('GET');
  });

  it('listAdminMembers(true) incluye eliminados', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse());
    vi.stubGlobal('fetch', fetchMock);
    await listAdminMembers(true);
    expect(lastCall(fetchMock).url).toContain('incluirEliminados=true');
  });

  it('createMember hace POST con el payload', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse());
    vi.stubGlobal('fetch', fetchMock);
    await createMember(payload);
    const { url, init } = lastCall(fetchMock);
    expect(url).toContain('/admin/miembros');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toMatchObject({ nombres: 'Nuevo', mostrarCorreo: true });
  });

  it('updateMember hace PUT al id con el payload', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    await updateMember(7, payload);
    const { url, init } = lastCall(fetchMock);
    expect(url).toContain('/admin/miembros/7');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toMatchObject({ correoInstitucional: 'nuevo@uptc.edu.co' });
  });

  it('deleteMember hace DELETE y restoreMember hace POST a /restaurar', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    await deleteMember(7);
    expect(lastCall(fetchMock).url).toContain('/admin/miembros/7');
    expect(lastCall(fetchMock).init.method).toBe('DELETE');
    await restoreMember(7);
    expect(lastCall(fetchMock).url).toContain('/admin/miembros/7/restaurar');
    expect(lastCall(fetchMock).init.method).toBe('POST');
  });
});
