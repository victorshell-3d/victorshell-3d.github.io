import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Hero } from '../../components/Hero';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { BACKEND_ENABLED, openInquiryEmail, submitToGoogleSheet } from '../../config/backend';
import { Zap, Layers, Plug } from 'lucide-react';

export const LandingPage = () => {
  const location = useLocation();
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', company: '', message: '', platform: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!BACKEND_ENABLED) {
      setStatus('submitting');
      const ok = await submitToGoogleSheet({
        type: 'Contact',
        name: formData.name,
        email: formData.email,
        org: formData.company,
        category: formData.platform,
        message: formData.message,
      });
      if (ok) {
        setStatus('success');
        setFormData({ name: '', email: '', company: '', message: '', platform: '' });
      } else {
        openInquiryEmail(`VictorShell Inquiry — ${formData.name || 'New Lead'}`, {
          Name: formData.name,
          Email: formData.email,
          Platform: formData.platform,
          Message: formData.message,
        });
        setStatus('error');
      }
      return;
    }
    setStatus('submitting');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', company: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    if (location.hash) {
      const targetElement = document.querySelector(location.hash);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  useEffect(() => {
    // Animate bars in the hero card on load
    const bars = document.querySelectorAll('.bar');
    bars.forEach((bar, index) => {
      const originalHeight = bar.style.height || getComputedStyle(bar).height;
      bar.style.height = '0';
      bar.style.transition = 'height 1s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      setTimeout(() => {
        bar.style.height = originalHeight;
      }, 500 + index * 150);
    });

    // Glass Card Magnetic Glow Logic
    const cards = document.querySelectorAll('.glass-card');
    const onCardMove = (e, card) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    };
    const cardListeners = [];
    cards.forEach((card) => {
      const listener = (e) => onCardMove(e, card);
      card.addEventListener('mousemove', listener);
      cardListeners.push({ card, listener });
    });



    // Scroll Animations (Intersection Observer for fade-in sections)
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll('.fade-in-section').forEach(section => {
      observer.observe(section);
    });

    // Stats Counter Animation
    let statsAnimated = false;
    const statsSection = document.querySelector('.stats');
    let statsObserver;
    if (statsSection) {
      statsObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !statsAnimated) {
          statsAnimated = true;
          document.querySelectorAll('.counter').forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const isFloat = target % 1 !== 0;
            const duration = 2000;
            const step = target / (duration / 16);

            let current = 0;
            const updateCounter = () => {
              current += step;
              if (current < target) {
                counter.innerText = isFloat ? current.toFixed(2) : Math.ceil(current);
                requestAnimationFrame(updateCounter);
              } else {
                counter.innerText = isFloat ? target.toFixed(2) : target;
              }
            };
            updateCounter();
          });
        }
      }, { threshold: 0.5 });
      statsObserver.observe(statsSection);
    }

    return () => {
      cardListeners.forEach(({ card, listener }) => {
        card.removeEventListener('mousemove', listener);
      });
      observer.disconnect();
      if (statsObserver) statsObserver.disconnect();
    };
  }, []);

  const handleFAQToggle = (e) => {
    const parent = e.currentTarget.parentElement;
    parent.classList.toggle('active');
  };

  return (
    <>

      <div className="bg-glow"></div>
      <div className="bg-glow-2"></div>

      <div className="maintenance-banner">
        <div className="maintenance-banner__track">
          VICTORSHELL 3D IS LIVE — 1 Month Free Trial for All Storefronts &nbsp;•&nbsp; Partner Program Open &nbsp;•&nbsp; support@victorshell.com
        </div>
      </div>

      <Navbar hasBanner />

      <main>
        <ErrorBoundary fallback={<div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h2>Failed to load 3D Scene</h2></div>}>
          <Hero />
        </ErrorBoundary>

        <section className="stats fade-in-section">
          <div className="stat-item">
            <h3 className="counter" data-target="6">0</h3><span>+</span>
            <p>XR Configurators</p>
          </div>
          <div className="stat-item">
            <h3 className="counter" data-target="60">0</h3><span>+</span>
            <p>FPS Performance</p>
          </div>
          <div className="stat-item">
            <h3 className="counter" data-target="100">0</h3><span>%</span>
            <p>Custom 3D Solutions</p>
          </div>
        </section>

        <section id="services" className="services fade-in-section">
          <h2>Why VictorShell?</h2>
          <div className="services-grid">
            <div className="service-card glass-card">
              <div className="service-card__icon" aria-hidden="true"><Zap size={20} /></div>
              <h3>Fast on Any Device</h3>
              <p>Smooth real-time 3D right in mobile and desktop browsers—no downloads needed.</p>
            </div>
            <div className="service-card glass-card">
              <div className="service-card__icon" aria-hidden="true"><Layers size={20} /></div>
              <h3>Built to Scale</h3>
              <p>Cloud infrastructure ready to power high-traffic storefronts reliably.</p>
            </div>
            <div className="service-card glass-card">
              <div className="service-card__icon" aria-hidden="true"><Plug size={20} /></div>
              <h3>Easy Integration</h3>
              <p>Drop into Shopify, WooCommerce, or custom sites with a simple embed.</p>
            </div>
          </div>
        </section>

        <section id="work" className="work fade-in-section">
          <h2>Featured Work</h2>
          <p className="section-desc">Explore live interactive 3D experiences.</p>
          <div className="portfolio-grid">
            <a href="https://victorshell.com/trikomi-react-demo/viewer/index.html" target="_blank" rel="noopener noreferrer" className="portfolio-item glass-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <img src="/assets/saas_3dviewer.jpg" alt="3D Viewer" />
              <div className="portfolio-overlay">
                <h3>3D Viewer</h3>
                <p>WebGPU-First 3D Engine</p>
              </div>
            </a>
            <a href="https://victorshell.com/trikomi-react-demo/sportswear-configurator/index.html" target="_blank" rel="noopener noreferrer" className="portfolio-item glass-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <img src="/assets/saas_sportswear.jpg" alt="Sportswear Configurator" />
              <div className="portfolio-overlay">
                <h3>Sportswear Customizer</h3>
                <p>Interactive 3D Apparel</p>
              </div>
            </a>
            <a href="https://victorshell.com/trikomi-react-demo/box-configurator/index.html" target="_blank" rel="noopener noreferrer" className="portfolio-item glass-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <img src="/assets/saas_packaging.jpg" alt="Packaging Box Configurator" />
              <div className="portfolio-overlay">
                <h3>Packaging Configurator</h3>
                <p>Real-Time Box Design & Quote</p>
              </div>
            </a>
            <a href="https://victorshell.com/trikomi-react-demo/eyewear-tryon/index.html" target="_blank" rel="noopener noreferrer" className="portfolio-item glass-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <img src="/assets/saas_eyewear.jpg" alt="Virtual Eyewear Try-On" />
              <div className="portfolio-overlay">
                <h3>Virtual Eyewear Try-On</h3>
                <p>AR Face Tracking</p>
              </div>
            </a>
            <a href="https://victorshell.com/trikomi-react-demo/360tour/index.html" target="_blank" rel="noopener noreferrer" className="portfolio-item glass-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <img src="/assets/saas_virtualtour.jpg" alt="360 Virtual Tour" />
              <div className="portfolio-overlay">
                <h3>360° Virtual Tour</h3>
                <p>Immersive Web Experiences</p>
              </div>
            </a>
            <a href="https://victorshell.com/trikomi-react-demo/jewelry-configurator/index.html" target="_blank" rel="noopener noreferrer" className="portfolio-item glass-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <img src="/assets/saas_jewelry.jpg" alt="Jewelry Configurator" />
              <div className="portfolio-overlay">
                <h3>Jewelry Configurator</h3>
                <p>Premium Diamond Shaders</p>
              </div>
            </a>
          </div>
        </section>

        <section id="pricing" className="pricing fade-in-section">
          <h2>Start With a Free Pilot</h2>
          <p className="section-desc">Try the full 3D suite free for 1 month, then tailor a plan to your store.</p>
          <div style={{ maxWidth: '680px', margin: '2rem auto 0', padding: '0 1rem' }}>
            <div className="glass-card" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.7, maxWidth: '520px', margin: '0 auto 2rem' }}>
                We tailor licensing to your products, SKU count, and storefront setup—no rigid tiers or surprise fees. Start free and talk to us directly.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/pilot" className="cta-button primary large">Apply for Free Pilot</Link>
                <button type="button" className="cta-button secondary large" onClick={() => setModalOpen(true)}>Contact Sales</button>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="faq fade-in-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-container">

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>What exactly is VictorShell? <span className="icon">+</span></button>
              <div className="faq-answer"><p>VictorShell delivers interactive 3D configurators, virtual try-ons, and 360° tours via a lightweight SDK and API key. Embed one script tag—we handle rendering, hosting, and licensing.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>How do I integrate VictorShell into my website? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Setup takes under 30 minutes. Generate an API key in your dashboard and drop our script or component into Shopify, WooCommerce, Magento, React, or plain HTML.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>Do I need a 3D model to get started? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Yes, a GLB or GLTF file of your product. If you don't have one, our team can build it as part of custom onboarding.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>How do we get started? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Apply for a free 1-month pilot to test the 3D suite on your store. After that, we tailor a custom setup based on your products and volume.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>Can I use the same API key across multiple domains and staging environments? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Yes. Licenses validate on your <strong>root domain</strong>, covering subdomains (like <code>shop.brand.com</code> or <code>staging.brand.com</code>) and regional TLDs automatically. Extra root domains are 50% off.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>What is the 1-Month Free Pilot? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Try the full 3D suite free for 1 month with a small watermark so you can evaluate it on your storefront—no payment details required.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>Does VictorShell work on mobile devices? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Yes. Our WebGPU-first engine falls back to WebGL 2.0 on older devices, with responsive touch controls for pinch-to-zoom, rotate, and supported AR features.</p></div>
            </div>

            <div className="faq-item">
              <button className="faq-question" onClick={handleFAQToggle}>Can you integrate these configurators into my existing website? <span className="icon">+</span></button>
              <div className="faq-answer"><p>Yes. Our SDK works with Shopify, WooCommerce, Magento, BigCommerce, and custom stacks, with a REST API for headless setups.</p></div>
            </div>

          </div>
        </section>

        <section className="marquee-section fade-in-section">
          <div className="marquee-content">
            <span className="marquee-item">E-COMMERCE</span>
            <span className="marquee-item">FASHION & APPAREL</span>
            <span className="marquee-item">FURNITURE</span>
            <span className="marquee-item">FINE JEWELRY</span>
            <span className="marquee-item">AUTOMOTIVE</span>
            <span className="marquee-item">SPORTSWEAR</span>
            {/* Duplicate for seamless scroll */}
            <span className="marquee-item">E-COMMERCE</span>
            <span className="marquee-item">FASHION & APPAREL</span>
            <span className="marquee-item">FURNITURE</span>
            <span className="marquee-item">FINE JEWELRY</span>
            <span className="marquee-item">AUTOMOTIVE</span>
            <span className="marquee-item">SPORTSWEAR</span>
          </div>
        </section>
      </main>

      {/* Contact Modal */}
      <div className={`modal-overlay ${modalOpen ? 'active' : ''}`} onClick={(e) => {
        if (e.target.classList.contains('modal-overlay')) {
          setModalOpen(false);
          setStatus('idle');
        }
      }}>
        <div className="modal-content">
          <button className="close-modal" onClick={() => { setModalOpen(false); setStatus('idle'); }}>&times;</button>
          <h3>Get in Touch</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Tell us about your store or project. We reply within 24 hours.</p>

          {status === 'success' ? (
            <div className="vs-alert vs-alert--success" style={{ textAlign: 'center' }}>
              Thank you! Your message has been received successfully. Our team will be in touch shortly.
            </div>
          ) : (
            <form onSubmit={handleContactSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Business Email</label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>E-Commerce Platform</label>
                <div className="vs-select-wrap">
                  <select
                    required
                    className="vs-select"
                    value={formData.platform}
                    onChange={e => setFormData({ ...formData, platform: e.target.value })}
                  >
                    <option value="" disabled>Select your platform</option>
                    <option value="shopify">Shopify</option>
                    <option value="woocommerce">WooCommerce</option>
                    <option value="magento">Magento</option>
                    <option value="bigcommerce">BigCommerce</option>
                    <option value="custom">Custom / Other</option>
                  </select>
                  <span className="vs-select__chevron" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
              </div>
              <div className="form-group">
                <label>Project Details</label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your vision..."
                  required
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                ></textarea>
              </div>
              {status === 'error' && (
                <div className="vs-alert vs-alert--error" style={{ marginBottom: '1rem' }}>
                  Message failed to send. Please try again or email us directly.
                </div>
              )}
              <button type="submit" className="cta-button primary w-100" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};
