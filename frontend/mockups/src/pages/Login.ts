import { login } from '../api';

export const renderLogin = (container: HTMLDivElement) => {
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
            <h2>EDUVERSE</h2>
            <p>University Project Portal</p>
          </div>
          <div class="login-welcome">
            <h1>Welcome back,<br><span class="text-yellow">Administrator.</span></h1>
            <p>Access and manage the core <span class="text-yellow">university research, collaboration,</span> and academic projects with ease.</p>
            <a href="/" class="login-back-link" data-link>Go to Homepage &rarr;</a>
          </div>
          <div class="login-footer-text">
            &copy; 2024 EduVerse Portal.
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-form-container">
          <h2>ADMIN LOGIN</h2>
          <p>Enter your credentials to manage projects.</p>
          <form id="login-form">
            <div class="form-group">
              <label>Username / Email</label>
              <input id="login-email" type="email" placeholder="admin@eduverse.ac" required />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input id="login-password" type="password" placeholder="••••••••••••" required />
              <a href="#" class="forgot-pwd">Forgot Password?</a>
            </div>
            <button type="submit" class="btn-primary-large">INGRESAR</button>
          </form>
          <p id="login-error" role="alert" style="color: #b42318; margin-top: 1rem;"></p>
          <a href="#" class="contact-support">Contact Support</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const email = form.querySelector<HTMLInputElement>('#login-email')!.value;
    const password = form.querySelector<HTMLInputElement>('#login-password')!.value;
    const error = document.querySelector<HTMLParagraphElement>('#login-error')!;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    button.disabled = true;
    error.textContent = '';
    try {
      const response = await login(email, password);
      localStorage.setItem('semillero_token', response.token);
      history.pushState(null, '', '/admin');
      window.dispatchEvent(new Event('popstate'));
    } catch (exception) {
      error.textContent = exception instanceof Error ? exception.message : 'No fue posible iniciar sesión.';
      button.disabled = false;
    }
  });
};
