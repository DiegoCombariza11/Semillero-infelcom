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
              <input type="text" placeholder="admin@eduverse.ac" required />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" placeholder="••••••••••••" required />
              <a href="#" class="forgot-pwd">Forgot Password?</a>
            </div>
            <button type="submit" class="btn-primary-large">INGRESAR</button>
          </form>
          <a href="#" class="contact-support">Contact Support</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById('login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    // Simulate login success and redirect to admin
    history.pushState(null, '', '/admin');
    window.dispatchEvent(new Event('popstate'));
  });
};
