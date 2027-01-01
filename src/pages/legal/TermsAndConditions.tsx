import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GlassCard, PageContainer, PageHeader } from '../../components/ui';

export const TermsAndConditions: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Terms and Conditions | VictorShell</title>
        <meta name="description" content="VictorShell Terms of Service and usage conditions." />
      </Helmet>

      <Navbar />

      <PageContainer size="md">
        <PageHeader
          title="Terms &"
          highlight="Conditions"
          subtitle={`Last updated: ${new Date().toLocaleDateString()}`}
        />

        <GlassCard>
          <div className="vs-prose">
            <p>
              Welcome to VictorShell. By accessing or using our website, software, or services, you agree to be bound by these Terms and Conditions. Please read them carefully.
            </p>

            <h2>1. Use of Services</h2>
            <p>
              VictorShell provides cloud-based 3D WebGL product configurators and related engineering services. You may use our services solely for your internal business operations and e-commerce integrations, in accordance with these Terms and any applicable subscription plans.
            </p>
            <p>
              You agree not to reverse engineer, decompile, or attempt to extract the source code of our 3D viewer, backend infrastructure, or proprietary rendering engine.
            </p>

            <h2>2. No Accounts or Subscriptions at This Stage</h2>
            <p>
              At this stage, the VictorShell website and public 3D demos do not require account registration, login, API keys, or paid subscriptions. All publicly available demos are provided for preview and evaluation purposes without charge or payment processing.
            </p>

            <h2>3. Intellectual Property</h2>
            <p>
              VictorShell retains all intellectual property rights in our platform, code, and generic 3D assets provided as part of the service. You retain all rights to any custom 3D models, textures, logos, and data you upload to the platform. By uploading content, you grant us a limited license to host and serve that content solely to provide the service to you.
            </p>

            <h2>4. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, VictorShell shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising out of your use of the service.
            </p>

            <h2>5. Termination</h2>
            <p>
              We may suspend or terminate your access to the service at any time, with or without cause, including for violations of these Terms. Upon termination, your right to use the service will immediately cease.
            </p>

            <h2>6. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will notify you of any material changes by posting the new Terms on this site. Your continued use of the service after any such changes constitutes your acceptance of the new Terms.
            </p>

            <h2>7. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us at:<br />
              <strong>legal@victorshell.com</strong>
            </p>
          </div>
        </GlassCard>
      </PageContainer>
      <Footer />
    </>
  );
};
