import React from 'react';
import { Link } from 'react-router-dom';
import { BACKEND_ENABLED } from '../../config/backend';

const TAGLINE_CHARS = 'WE MAKE U STAND ABOVE ALL'.split('');

const SOCIAL_LINKS = [
  {
    href: 'https://www.facebook.com/victorshelltech',
    label: 'Facebook',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    href: 'https://twitter.com/victorshelltech',
    label: 'Twitter / X',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622 5.912-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    href: 'https://www.linkedin.com/company/victorshelltech',
    label: 'LinkedIn',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    href: 'https://www.youtube.com/channel/UCGsg66t7Biam88O0HvbqWFA',
    label: 'YouTube',
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="var(--bg-elevated)" />
      </svg>
    ),
  },
];

export const Footer: React.FC = () => {
  return (
    <footer className="vs-footer">
      <div className="footer-links-container vs-footer__grid">
        {/* Brand Column */}
        <div className="vs-footer__brand">
          <div className="vs-brand">
            <img src="/assets/logo.png" alt="VictorShell Logo" className="vs-brand__logo" />
            <div className="vs-brand__text">
              <span className="vs-brand__name">VICTORSHELL</span>
              <div className="vs-brand__tagline" aria-hidden="true">
                {TAGLINE_CHARS.map((char, i) => (
                  <span key={i}>{char === ' ' ? '\u00A0' : char}</span>
                ))}
              </div>
            </div>
          </div>
          <p className="vs-footer__desc">
            Enterprise 3D product configurators and virtual try-ons that integrate seamlessly with your e-commerce stack.
          </p>
        </div>

        {/* Products Column */}
        <div>
          <h4 className="vs-footer__heading">Products</h4>
          <ul className="vs-footer__list">
            <li><Link to="/solutions/sportswear" className="vs-footer__link">Sportswear Configurator</Link></li>
            <li><a href="https://victorshell.com/trikomi-react-demo/viewer/index.html" target="_blank" rel="noopener noreferrer" className="vs-footer__link">3D Model Viewer</a></li>
            <li><a href="https://victorshell.com/trikomi-react-demo/box-configurator/index.html" target="_blank" rel="noopener noreferrer" className="vs-footer__link">Box Configurator</a></li>
            <li><a href="https://victorshell.com/trikomi-react-demo/eyewear-tryon/index.html" target="_blank" rel="noopener noreferrer" className="vs-footer__link">Eyewear Try-On</a></li>
            <li><a href="https://victorshell.com/trikomi-react-demo/360tour/index.html" target="_blank" rel="noopener noreferrer" className="vs-footer__link">360 Virtual Tour</a></li>
            <li><a href="https://victorshell.com/trikomi-react-demo/jewelry-configurator/index.html" target="_blank" rel="noopener noreferrer" className="vs-footer__link">Jewelry Configurator</a></li>
          </ul>
        </div>

        {/* Resources Column */}
        <div>
          <h4 className="vs-footer__heading">Resources &amp; GitHub</h4>
          <ul className="vs-footer__list">
            <li><a href="/docs/index.html" className="vs-footer__link">API Documentation</a></li>
            <li><a href="https://github.com/victorshell-3d/trikomi-react-demo" target="_blank" rel="noopener noreferrer" className="vs-footer__link">React Monorepo Showcase</a></li>
            <li><a href="https://github.com/victorshell-3d/trikomi-vanilla-demo" target="_blank" rel="noopener noreferrer" className="vs-footer__link">Vanilla JS Showcase Demos</a></li>
            <li><a href="https://github.com/victorshell-3d" target="_blank" rel="noopener noreferrer" className="vs-footer__link vs-footer__link--accent">GitHub Organization</a></li>
          </ul>
        </div>

        {/* Company Column */}
        <div>
          <h4 className="vs-footer__heading">Company</h4>
          <ul className="vs-footer__list">
            <li><Link to="/about-us" className="vs-footer__link">About Us</Link></li>
            <li><Link to="/platform-capabilities" className="vs-footer__link">The Trikomi Engine</Link></li>
            <li><Link to="/why-victorshell" className="vs-footer__link">Why VictorShell</Link></li>
            <li><Link to="/partners" className="vs-footer__link vs-footer__link--accent">Partner Program</Link></li>
            <li><Link to="/pilot" className="vs-footer__link vs-footer__link--cyan">Design Partner Pilot</Link></li>
            <li><Link to="/book-demo" className="vs-footer__link vs-footer__link--accent">Book a Live Demo</Link></li>
            <li><Link to="/contact" className="vs-footer__link">Contact Sales</Link></li>
          </ul>
        </div>

        {/* Legal Column */}
        <div>
          <h4 className="vs-footer__heading">Legal</h4>
          <ul className="vs-footer__list">
            <li><Link to="/privacy-policy" className="vs-footer__link">Privacy Policy</Link></li>
            <li><Link to="/terms" className="vs-footer__link">Terms &amp; Conditions</Link></li>
            {BACKEND_ENABLED && (
              <li><Link to="/refund-policy" className="vs-footer__link">Refund Policy</Link></li>
            )}
          </ul>
        </div>

        {/* Account Column */}
        {BACKEND_ENABLED && (
          <div>
            <h4 className="vs-footer__heading">Account</h4>
            <ul className="vs-footer__list">
              <li><Link to="/login" className="vs-footer__link">Login</Link></li>
              <li><Link to="/register" className="vs-footer__link">Register</Link></li>
              <li><Link to="/dashboard" className="vs-footer__link">Dashboard</Link></li>
            </ul>
          </div>
        )}
      </div>

      <div className="footer-bottom vs-footer__bottom">
        <p className="vs-footer__copy">&copy; 2026 VictorShell. All Rights Reserved.</p>
        <div className="social-links vs-footer__socials">
          {SOCIAL_LINKS.map(({ href, label, svg }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="vs-footer__social"
            >
              {svg}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};
