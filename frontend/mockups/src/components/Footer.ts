export const Footer = (): string => {
  return `
    <footer class="footer">
      <div class="footer-container">
        
        <div class="footer-brand">
          <div class="footer-logos">
            <span class="footer-logo-uptc">UPTC</span>
            <div class="footer-separator"></div>
            <span class="footer-logo-infelcom">INFELCOM</span>
          </div>
          <p class="footer-description">
            Grupo de Investigación INFELCOM.<br/>
            Universidad Pedagógica y Tecnológica de Colombia.
          </p>
        </div>

        <div class="footer-contact">
          <h4 class="footer-title">Contacto</h4>
          <ul class="footer-links">
            <li>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              Avenida Central del Norte 39-115, Tunja
            </li>
            <li>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              +57 (8) 7405626
            </li>
            <li>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              infelcom@uptc.edu.co
            </li>
          </ul>
        </div>

        <div class="footer-legal">
          <h4 class="footer-title">Legal</h4>
          <ul class="footer-links">
            <li><a href="#">Términos y condiciones</a></li>
            <li><a href="#">Política de privacidad</a></li>
            <li><a href="#">Mapa del sitio</a></li>
          </ul>
        </div>

        <div class="footer-actions">
          <a href="/login" data-link class="btn-admin">Acceso administrativo</a>
        </div>

      </div>
      
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} Universidad Pedagógica y Tecnológica de Colombia. Todos los derechos reservados.</p>
      </div>
    </footer>
  `;
};
