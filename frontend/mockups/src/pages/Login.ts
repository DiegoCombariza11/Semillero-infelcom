import { TOKEN_KEY, getMe, isLoggedIn, login, logout } from '../api';

export const renderLogin = (container: HTMLDivElement) => {
  document.title = 'Acceso | Semillero VR/XR';
  container.innerHTML = `
    <div class="login-page">
      <div class="login-left">
        <div class="login-overlay"></div>
        <div class="login-diagonal-container">
          <div class="login-stripe-black"></div>
          <div class="login-stripe-yellow-thick"></div>
          <div class="login-stripe-yellow-thin"></div>
        </div>
        <div class="login-left-content">
          <div class="login-brand">
            <h2>SEMILLERO VR/XR</h2>
            <p>INFELCOM · UPTC</p>
          </div>
          <div class="login-welcome">
            <h1>Bienvenido de nuevo,<br><span class="text-yellow">investigador.</span></h1>
            <p>Gestiona los <span class="text-yellow">proyectos de realidad virtual y extendida</span> del semillero: contenido, galerías, manuales y publicación en el portal.</p>
            <a href="/" class="login-back-link" data-link>Ir al portal &rarr;</a>
          </div>
          <div class="login-footer-text">
            &copy; ${new Date().getFullYear()} Semillero VR/XR · Grupo de Investigación INFELCOM.
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-form-container">
          <h2>INICIAR SESIÓN</h2>
          <p>Usa tu cuenta institucional para administrar los proyectos.</p>
          <form id="login-form" novalidate>
            <div class="form-group">
              <label for="login-email">Correo institucional</label>
              <input id="login-email" type="email" placeholder="usuario@uptc.edu.co" autocomplete="username" required />
            </div>
            <div class="form-group">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" placeholder="••••••••••••" autocomplete="current-password" required />
            </div>
            <button type="submit" class="btn-primary-large">INGRESAR</button>
          </form>
          <p id="login-error" role="alert" style="color: #b42318; margin-top: 1rem;"></p>
          <a href="mailto:infelcom@uptc.edu.co" class="contact-support">¿Problemas para ingresar? Contacta al coordinador</a>
        </div>
      </div>
    </div>
  `;

  const goToAdmin = () => {
    history.pushState(null, '', '/admin');
    window.dispatchEvent(new Event('popstate'));
  };

  // Si ya hay una sesión válida no tiene sentido volver a pedir credenciales.
  if (isLoggedIn()) getMe().then(goToAdmin).catch(logout);

  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const email = form.querySelector<HTMLInputElement>('#login-email')!.value.trim();
    const password = form.querySelector<HTMLInputElement>('#login-password')!.value;
    const error = document.querySelector<HTMLParagraphElement>('#login-error')!;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    if (!email || !password) {
      error.textContent = 'Ingresa tu correo institucional y tu contraseña.';
      return;
    }

    button.disabled = true;
    button.textContent = 'INGRESANDO…';
    error.textContent = '';
    try {
      const response = await login(email, password);
      localStorage.setItem(TOKEN_KEY, response.token);
      goToAdmin();
    } catch (exception) {
      error.textContent = exception instanceof Error ? exception.message : 'No fue posible iniciar sesión.';
      button.disabled = false;
      button.textContent = 'INGRESAR';
    }
  });
};
