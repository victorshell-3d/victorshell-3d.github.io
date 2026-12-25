import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { useNavigate } from 'react-router-dom';
import { Button, PageContainer } from '../../components/ui';

interface SolutionProps {
  title: string;
  subtitle: string;
  description: string;
  demoUrl: string;
  features: string[];
  price?: string;
}

export const SolutionTemplate: React.FC<SolutionProps> = ({ title, subtitle, description, demoUrl, features, price }) => {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>{title} | VictorShell</title>
        <meta name="description" content={description} />
      </Helmet>

      <Navbar />

      <PageContainer size="lg">
        <button onClick={() => navigate('/')} className="vs-back-btn">
          &larr; Back to Home
        </button>

        <div className="vs-grid-2">
          <div>
            <h1 className="vs-solution-title">{title}</h1>
            <h2 className="vs-solution-subtitle">{subtitle}</h2>
            <p className="vs-solution-desc">{description}</p>

            <ul className="vs-feature-list">
              {features.map((feature, idx) => (
                <li key={idx}>
                  <span className="vs-feature-check">✓</span> {feature}
                </li>
              ))}
            </ul>

            <div className="vs-row">
              <Button variant="primary" size="lg" onClick={() => navigate('/pilot')}>
                Start Free Pilot
              </Button>
              <span className="vs-text-muted vs-text-sm">{price ? `Starting at ${price}/mo` : 'Free 1-month pilot • Custom quote'}</span>
            </div>
          </div>

          <div className="vs-demo-frame">
            <iframe
              src={demoUrl}
              title={`${title} Demo`}
              allow="xr-spatial-tracking"
            />
          </div>
        </div>
      </PageContainer>
      <Footer />
    </>
  );
};
