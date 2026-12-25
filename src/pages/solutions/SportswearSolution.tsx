import React from 'react';
import { SolutionTemplate } from './SolutionTemplate';

export const SportswearSolution = () => {
  return (
    <SolutionTemplate
      title="3D Sportswear Configurator"
      subtitle="Interactive 3D Apparel for E-Commerce"
      description="Let shoppers customize team uniforms and apparel in real time—swap colors, place text, and upload logos right in the browser."
      demoUrl="https://victorshell.com/trikomi-react-demo/sportswear-configurator/index.html"
      features={[
        "Drag & Drop Logo & Text Placement",
        "Instant Color Swapping across fabric panels",
        "Custom Fabric Material Library (Cotton, Mesh, Silk)",
        "PDF Order Form Export with exact coordinates",
        "Seamless integration with Shopify & WooCommerce"
      ]}
    />
  );
};
