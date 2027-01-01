import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GlassCard, PageContainer, PageHeader } from '../../components/ui';

export const PrivacyPolicy: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | VictorShell</title>
        <meta name="description" content="VictorShell Privacy Policy and data protection guidelines." />
      </Helmet>

      <Navbar />

      <PageContainer size="md">
        <PageHeader
          title="Privacy"
          highlight="Policy"
          subtitle={`Last updated: ${new Date().toLocaleDateString()}`}
        />

        <GlassCard>
          <div className="vs-prose">
            <p>
              VictorShell Studio ("VictorShell", "we", "our", or "us") is committed to protecting your privacy. This Privacy Policy outlines how we collect, use, and safeguard information when you use our WebGPU 3D rendering platform, product configurators, and enterprise software services.
            </p>

            <h2>1. Data Collection & Device Telemetry</h2>
            <p>
              We collect minimal device and hardware telemetry necessary to optimize real-time WebGPU and WebGL 3D graphics performance. This includes GPU vendor details, screen resolution, browser capabilities, and anonymous interaction metrics within our 3D configurators.
            </p>

            <h2>2. No Accounts or Authentication</h2>
            <p>
              At this stage, VictorShell does not offer user accounts, login, or third-party authentication (such as Google OAuth). You can browse the website and try our interactive 3D demos without signing in or providing personal account credentials.
            </p>

            <h2>3. No Payment Processing</h2>
            <p>
              We do not currently collect payments, billing details, or subscription fees through this website. No credit card or payment information is requested, processed, or stored by VictorShell.
            </p>

            <h2>4. Data Protection & Your Rights</h2>
            <p>
              You maintain full rights to request access to, correction of, or complete deletion of your personal data stored within our ecosystem. You may exercise these rights at any time by submitting a request to our legal team.
            </p>

            <h2>5. Contact Us</h2>
            <p>
              If you have any questions regarding this Privacy Policy or our data practices, please contact us at:<br />
              <strong>support@victorshell.com</strong>
            </p>
          </div>
        </GlassCard>
      </PageContainer>
      <Footer />
    </>
  );
};
