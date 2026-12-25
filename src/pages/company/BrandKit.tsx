import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { appStore } from '../../store/AppStore';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Accordion, Alert, Badge, Button, Checkbox, ControlPanel, GlassCard, IconButton, Input, Modal, ProgressBar, RadioGroup, Select, SliderControl, Stepper, SwatchPicker, Switch, Tabs, Toast, Toolbar } from '../../components/ui';
import { Camera, Maximize2, RotateCcw, Sun, Box, Eye } from 'lucide-react';

const COLOR_TOKENS = [
  { name: 'Background', varName: '--bg-color' },
  { name: 'Primary Accent', varName: '--accent-1' },
  { name: 'Secondary Accent', varName: '--accent-2' },
  { name: 'Tertiary Accent', varName: '--accent-3' },
  { name: 'Primary Text', varName: '--text-main' },
  { name: 'Muted Text', varName: '--text-muted' },
  { name: 'Glass Surface', varName: '--glass-bg' },
  { name: 'Glass Border', varName: '--glass-border' },
];

export const BrandKit: React.FC = observer(() => {
  const { theme } = appStore;
  const [computedColors, setComputedColors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState('Monthly');
  const [activeTool, setActiveTool] = useState('orbit');
  const [swatchColor, setSwatchColor] = useState('#6366f1');
  const [metalness, setMetalness] = useState(75);
  const [roughness, setRoughness] = useState(25);
  const [autoRotate, setAutoRotate] = useState(true);
  const [shadows, setShadows] = useState(true);
  const [renderQuality, setRenderQuality] = useState('Ultra');
  const [hdriPreset, setHdriPreset] = useState('Studio Softbox');
  const [quantity, setQuantity] = useState(2);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const styles = getComputedStyle(document.documentElement);
      const values: Record<string, string> = {};
      for (const token of COLOR_TOKENS) {
        values[token.varName] = styles.getPropertyValue(token.varName).trim() || '—';
      }
      setComputedColors(values);
    });
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const toggleTheme = () => {
    appStore.toggleTheme();
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-color)',
        backgroundImage: theme === 'dark' ? "url('/assets/brand-kit-bg.jpg')" : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        color: 'var(--text-main)',
      }}
    >
      <Helmet>
        <title>Brand Kit & Theme System | VictorShell</title>
      </Helmet>

      <Navbar />

      <main style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: 'clamp(6.25rem, 8vw, 7.5rem) var(--section-pad-x) var(--space-16)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '3rem' }}>
          <div>
            <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-block', marginBottom: '1rem' }}>
              ← Back to Home
            </Link>
            <div>
              <span className="badge" style={{ marginBottom: '0.75rem' }}>DESIGN SYSTEM</span>
            </div>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700, margin: 0, letterSpacing: '-0.03em' }}>
              VictorShell <span className="gradient-text" style={{ fontWeight: 300 }}>Brand Kit</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: 300 }}>
              Live review of logos, actual CSS color tokens, typography, glassmorphism cards, and interactive controls.
            </p>
          </div>
          <Button variant="secondary" onClick={toggleTheme}>
            Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme
          </Button>
        </div>

        {/* 1. Logo & Wordmark */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>1. Logo & Wordmark</h2>
          <div className="glass-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src="/assets/logo.png" alt="VictorShell Logo" style={{ height: '48px', display: 'block' }} />
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.0 }}>
                <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '0.04em', fontFamily: "'Space Grotesk', sans-serif" }}>
                  VICTORSHELL
                </span>
                <span style={{ fontSize: '0.55rem', fontWeight: 600, color: 'var(--text-muted)', fontFamily: "'Space Mono', monospace", marginTop: '4px', letterSpacing: '0.12em' }}>
                  WE MAKE U STAND ABOVE ALL
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Color Palette */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>2. Color Tokens (Live from CSS)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: '1.25rem' }}>
            {COLOR_TOKENS.map((c) => (
              <div key={c.name} className="glass-card" style={{ padding: '1.25rem' }}>
                <div
                  style={{
                    height: '64px',
                    borderRadius: '10px',
                    background: `var(${c.varName})`,
                    border: '1px solid var(--glass-border)',
                    marginBottom: '0.75rem',
                  }}
                />
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {c.varName}
                </div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {computedColors[c.varName] || '—'}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Typography */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>3. Typography</h2>
          <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontFamily: "'Space Mono', monospace", color: 'var(--text-muted)' }}>H1 / Display — Apple Bold + Thin Combo</div>
              <div style={{ fontSize: '2.75rem', fontWeight: 700, lineHeight: 1.08, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif", letterSpacing: '-0.03em' }}>
                Immersive <span className="gradient-text" style={{ fontWeight: 300 }}>3D Commerce</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontFamily: "'Space Mono', monospace", color: 'var(--text-muted)' }}>H2 / Section Heading — Bold + Thin Combo</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif", letterSpacing: '-0.022em' }}>
                Enterprise Capabilities. <span style={{ fontWeight: 300, color: 'var(--text-muted)' }}>Zero Friction.</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontFamily: "'Space Mono', monospace", color: 'var(--text-muted)' }}>Body Copy — Light (300)</div>
              <p style={{ color: 'var(--text-muted)', margin: 0, maxWidth: '65ch', fontWeight: 300, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', sans-serif", letterSpacing: '-0.01em', lineHeight: 1.65 }}>
                Powered by the proprietary Trikomi SDK, our engine runs natively in mobile and desktop browsers—no apps, no plugins, just instant immersion.
              </p>
            </div>
          </div>
        </section>

        {/* 4. UI Kit Components */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>4. Buttons, Badges & Cards</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            <GlassCard>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <Badge>DEFAULT</Badge>
                <Badge variant="accent">ACCENT</Badge>
                <Badge variant="popular">MOST POPULAR</Badge>
              </div>
              <h3 style={{ margin: '0 0 0.5rem' }}>Button Variants</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                Reusable <code>&lt;Button /&gt;</code> with primary, secondary, and ghost styles.
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <Button variant="primary" size="sm">Small</Button>
                <Button variant="primary" size="sm">Primary CTA</Button>
                <Button variant="secondary" size="sm">Secondary</Button>
                <Button variant="ghost" size="sm">Ghost</Button>
              </div>
            </GlassCard>

            <GlassCard featured>
              <Badge variant="popular">FEATURED CARD</Badge>
              <h3 style={{ margin: '0.85rem 0 0.5rem' }}>Featured Glass Card</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>
                Frosted-glass surface with ambient indigo glow and top-edge highlight.
              </p>
            </GlassCard>
          </div>
        </section>

        {/* 5. Form Controls, Tabs & Alerts */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>5. Inputs, Tabs & Alerts</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <Input label="API Key Label" placeholder="e.g. Production Storefront" />
              <div>
                <div className="vs-label" style={{ marginBottom: '0.5rem' }}>Billing Cycle Tabs</div>
                <Tabs tabs={['Monthly', 'Yearly', 'One-Time']} activeTab={activeTab} onChange={setActiveTab} />
              </div>
            </GlassCard>

            <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <Alert variant="info">Info: 1-Month Free Trial active on all storefronts.</Alert>
              <Alert variant="success">Success: ES256 license key verified.</Alert>
              <Alert variant="warning">Warning: Staging domain rate limit approaching.</Alert>
            </GlassCard>
          </div>
        </section>

        {/* 6. Accordion */}
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>6. Accordion (FAQ)</h2>
          <Accordion
            items={[
              { title: 'How do I use the VictorShell UI Kit?', content: 'Import components directly from src/components/ui across any page.' },
              { title: 'Does it support Dark & Light themes?', content: 'Yes, all tokens automatically adapt via CSS custom properties.' },
            ]}
          />
        </section>

        {/* 7. 3D Configurator Controls */}
        <section>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>7. 3D Configurator Controls</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div className="vs-label" style={{ marginBottom: '0.6rem' }}>Floating Viewport Toolbar</div>
                <Toolbar>
                  <IconButton label="Orbit / Inspect" active={activeTool === 'orbit'} onClick={() => setActiveTool('orbit')}>
                    <Box size={18} />
                  </IconButton>
                  <IconButton label="Lighting" active={activeTool === 'light'} onClick={() => setActiveTool('light')}>
                    <Sun size={18} />
                  </IconButton>
                  <IconButton label="AR Preview" active={activeTool === 'ar'} onClick={() => setActiveTool('ar')}>
                    <Eye size={18} />
                  </IconButton>
                  <IconButton label="Screenshot" onClick={() => {}}>
                    <Camera size={18} />
                  </IconButton>
                  <IconButton label="Reset Camera" onClick={() => {}}>
                    <RotateCcw size={18} />
                  </IconButton>
                  <IconButton label="Fullscreen" onClick={() => {}}>
                    <Maximize2 size={18} />
                  </IconButton>
                </Toolbar>
              </div>

              <div>
                <div className="vs-label" style={{ marginBottom: '0.6rem' }}>Material Swatches</div>
                <SwatchPicker
                  colors={[
                    { name: 'Indigo', hex: '#6366f1' },
                    { name: 'Purple', hex: '#c084fc' },
                    { name: 'Teal', hex: '#14b8a6' },
                    { name: 'Rose', hex: '#f43f5e' },
                    { name: 'Obsidian', hex: '#1e293b' },
                  ]}
                  value={swatchColor}
                  onChange={setSwatchColor}
                />
              </div>
            </GlassCard>

            <ControlPanel title="PBR Material Inspector" badge="LIVE">
              <SliderControl label="Metalness" value={metalness} unit="%" onChange={setMetalness} />
              <SliderControl label="Roughness" value={roughness} unit="%" onChange={setRoughness} />
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', paddingTop: '0.25rem' }}>
                <Switch label="Auto-Rotate" checked={autoRotate} onChange={setAutoRotate} />
                <Checkbox label="Contact Shadows" checked={shadows} onChange={setShadows} />
              </div>
              <div>
                <div className="vs-label" style={{ marginBottom: '0.5rem' }}>Render Quality</div>
                <RadioGroup options={['Balanced', 'High', 'Ultra']} value={renderQuality} onChange={setRenderQuality} />
              </div>
              <Select
                label="Environment HDRI"
                options={['Studio Softbox', 'Showroom Daylight', 'Cyber Neon']}
                value={hdriPreset}
                onChange={(e) => setHdriPreset(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
                <Stepper label="Quantity" value={quantity} onChange={setQuantity} />
                <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>Export GLB</Button>
              </div>
              <ProgressBar label="Asset Streaming" value={84} />
            </ControlPanel>
          </div>
        </section>

        <Modal open={modalOpen} title="Export 3D Asset" onClose={() => setModalOpen(false)}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 1.25rem' }}>
            Ready to export configured scene ({hdriPreset}, {renderQuality} quality, {quantity}x).
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                setToastOpen(true);
                setTimeout(() => setToastOpen(false), 2500);
              }}
            >
              Download .GLB
            </Button>
          </div>
        </Modal>

        <Toast open={toastOpen} message="GLB scene exported successfully." />
      </main>
      <Footer />
    </div>
  );
});
