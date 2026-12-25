import React, { useEffect, useRef } from 'react';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router-dom';
import {
  ThreeViewer,
  OrbitControlsPlugin,
  EnvironmentPlugin,
  GLTFPlugin,
  BloomPlugin,
  FloorPlugin,
  DiamondPlugin,
  viewerStore
} from '@trikomi/core';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui';

export const TestJewelryRoute = observer(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ThreeViewer | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Set global viewerStore defaults
    viewerStore.setFloorTransparent(true);
    viewerStore.setBloomEnabled(true);
    viewerStore.setBloomStrength(0.1);
    viewerStore.setBloomRadius(0.2);
    viewerStore.setBloomThreshold(0.85);

    // 2. Instantiate ThreeViewer with plugins registered in onAuthorized
    const viewer = new ThreeViewer(containerRef.current, viewerStore, {
      assetBaseUrl: '/assets/',
      onAuthorized: () => {
        console.log('🔐 [TestJewelryRoute] License Authorized -> Attaching Plugins');
        viewer.addPlugin(new EnvironmentPlugin());
        viewer.addPlugin(new FloorPlugin());
        viewer.addPlugin(new BloomPlugin());
        viewer.addPlugin(new DiamondPlugin());
      }
    });

    viewerStore.viewer = viewer;
    viewerRef.current = viewer;

    viewer.addPlugin(new OrbitControlsPlugin());
    viewer.addPlugin(new GLTFPlugin());

    // 3. Load model
    const gltfPlugin = viewer.getPlugin(GLTFPlugin) as GLTFPlugin;
    if (gltfPlugin && gltfPlugin.loadModel) {
      console.log('💎 [TestJewelryRoute] Loading /assets/engagementring_configurator_7e501e7261.glb...');
      gltfPlugin.loadModel('/assets/engagementring_configurator_7e501e7261.glb', 'jewelry_model').then(() => {
        viewerStore.setActiveModelName('jewelry_model');
        console.log('✅ [TestJewelryRoute] Model loaded and activeModelName set');
      }).catch(err => {
        console.error('❌ [TestJewelryRoute] Failed to load engagementring_configurator_7e501e7261.glb', err);
      });
    }

    return () => {
      console.log('🧹 [TestJewelryRoute] Teardown & Unmount');
      viewerStore.setActiveModelName('');
      viewerStore.viewer = null;
      viewer.dispose();
      viewerRef.current = null;
    };
  }, []);

  return (
    <div className="vs-test-viewport">
      <Navbar />

      {/* Test Navigation Bar */}
      <div className="vs-test-bar">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => navigate('/test-jewelry')}
        >
          💎 3D Jewelry Test Route (/test-jewelry)
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => navigate('/login')}
        >
          🔐 Switch to Login Route (/login)
        </Button>
      </div>

      {/* 3D Viewport Canvas */}
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
});
