import { Globe, MessageCircle, Briefcase, Video } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/images/logo.svg" alt="Victor Shell Logo" style={{ height: '24px' }} />
          <span style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '1.1rem', color: 'white', letterSpacing: '-0.02em' }}>Victor Shell</span>
        </div>
        
        <div className="footer-copyright" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          &copy; 2026 Victor Shell Technologies. All Rights Reserved.
        </div>

        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <Link to="/privacy-policy" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Privacy</Link>
          <Link to="/terms" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Terms</Link>
          <div className="footer-socials" style={{ marginLeft: '16px' }}>
            <a href="#"><Globe size={18} /></a>
            <a href="#"><MessageCircle size={18} /></a>
            <a href="#"><Briefcase size={18} /></a>
            <a href="#"><Video size={18} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};
