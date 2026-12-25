import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button, GlassCard, PageContainer, PageHeader } from '../components/ui';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <PageContainer size="sm">
        <GlassCard>
          <PageHeader
            title="404"
            highlight="Page Not Found"
            subtitle="The page you are looking for might have been removed, had its name changed, or is temporarily unavailable."
            align="center"
          />
          <div className="vs-row vs-row--center">
            <Button variant="primary" onClick={() => navigate('/')}>
              Return to Home
            </Button>
          </div>
        </GlassCard>
      </PageContainer>
      <Footer />
    </>
  );
};
