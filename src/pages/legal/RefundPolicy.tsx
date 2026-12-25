import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GlassCard, PageContainer, PageHeader } from '../../components/ui';

export const RefundPolicy: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Refund Policy | VictorShell</title>
        <meta name="description" content="VictorShell Refund and Cancellation Policy" />
      </Helmet>

      <Navbar />

      <PageContainer size="md">
        <PageHeader
          title="Refund &"
          highlight="Cancellation Policy"
          subtitle={`Last updated: ${new Date().toLocaleDateString()}`}
        />

        <GlassCard>
          <div className="vs-prose">
            <h2>1. Two-Stage Subscription Cancellation</h2>
            <p>
              You may cancel your auto-renewal at any time directly from your Subscriptions dashboard. When you cancel auto-renewal, your payment method will not be charged for subsequent billing cycles, and your paid 3D rendering access remains <strong>fully active until the end of your current paid term</strong>.
            </p>

            <h2>2. 7-Day Money-Back Guarantee & Refund Requests</h2>
            <p>
              We offer a strict <strong>7-Day Money-Back Guarantee</strong> on all initial subscription purchases. If you are not satisfied with your plan within the first seven (7) calendar days of purchase, you may click <strong>"Request 7-Day Refund"</strong> on your dashboard or contact support@victorshell.com to receive a full refund.
            </p>
            <p>
              Upon processing a 7-day refund, your subscription and associated API keys will be immediately revoked. After the initial 7 calendar days, subscription payments are non-refundable.
            </p>

            <h2>3. Custom Development</h2>
            <p>
              For "Custom 3D App Dev" projects and bespoke engineering services, refunds are handled according to the specific milestones and terms outlined in your custom Service Level Agreement (SLA). Deposits for custom work are generally non-refundable once production has started.
            </p>

            <h2>4. Contact Us</h2>
            <p>
              If you have any questions about our Refund Policy, please contact us at:<br />
              <strong>support@victorshell.com</strong>
            </p>
          </div>
        </GlassCard>
      </PageContainer>
      <Footer />
    </>
  );
};
