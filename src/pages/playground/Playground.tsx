import React, { useEffect, useRef, useState } from 'react';
import { reaction } from 'mobx';
import { observer } from 'mobx-react-lite';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { appStore } from '../../store/AppStore';
import { Navbar } from '../../components/layout/Navbar';
import { Badge, Button, Input, Textarea } from '../../components/ui';
import { getErrorMessage } from '../../utils/errors';

/** Shape of the JSON response from /api/public/sync-license and /api/public/validate-license. */
interface SdkSyncResponse {
  token?: string;
  message?: string;
  reason?: string;
  revoked?: boolean;
  [key: string]: unknown;
}

/** Decoded JWT claims from a Trikomi ES256 license token. */
interface DecodedJwtClaims {
  kid?: string;
  b?: boolean;
  e?: number;
  d?: string[];
  features?: string[];
  [key: string]: unknown;
}

interface LogEntry {
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  details?: unknown;
}

export const Playground = observer(() => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Playground Config State
  const [configInput, setConfigInput] = useState<string>(
    `window.trikomi_config = {\n    apiKey: '', // Paste public API key from dashboard\n    fallbackJwt: '' // Optional offline JWT fallback\n};`
  );
  const [domainInput, setDomainInput] = useState<string>(window.location.hostname || 'localhost');
  const [extractedApiKey, setExtractedApiKey] = useState<string>('');
  const [extractedJwt, setExtractedJwt] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [syncResult, setSyncResult] = useState<SdkSyncResponse | null>(null);
  const [, setValidateResult] = useState<SdkSyncResponse | null>(null);
  const [jwtClaims, setJwtClaims] = useState<DecodedJwtClaims | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Parse config input whenever user changes text
  useEffect(() => {
    try {
      const keyMatch = configInput.match(/apiKey\s*:\s*['"]([^'"]+)['"]/);
      const jwtMatch = configInput.match(/fallbackJwt\s*:\s*['"]([^'"]+)['"]/);

      const apiKey = keyMatch ? keyMatch[1] : '';
      const jwt = jwtMatch ? jwtMatch[1] : '';

      setExtractedApiKey(apiKey);
      setExtractedJwt(jwt);

      if (jwt) {
        decodeJwtPayload(jwt);
      }
    } catch {
      // ignore partial typing errors
    }
  }, [configInput]);

  const addLog = (type: 'info' | 'success' | 'warning' | 'error', message: string, details?: unknown) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [{ timestamp: time, type, message, details }, ...prev]);
  };

  const decodeJwtPayload = (tokenString: string) => {
    try {
      const parts = tokenString.split('.');
      if (parts.length === 3) {
        const payloadStr = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
        const parsed = JSON.parse(payloadStr);
        setJwtClaims(parsed);
        return parsed;
      }
    } catch {
      setJwtClaims(null);
    }
    return null;
  };

  // Test 1: Sync License (API Key -> ES256 Token)
  const handleSyncLicense = async () => {
    if (!extractedApiKey) {
      addLog('error', 'Sync Failed: No API Key found in configuration snippet.');
      return;
    }

    setLoading(true);
    addLog('info', `Initiating POST /api/public/sync-license for Domain [${domainInput}]...`);

    try {
      const res = await fetch('/api/public/sync-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: extractedApiKey, domain: domainInput })
      });

      const data = await res.json();
      setSyncResult(data);

      if (res.ok) {
        addLog('success', 'Sync Successful! Received ES256 Signed License JWT.', data);
        if (data.token) {
          decodeJwtPayload(data.token);
        }
      } else {
        addLog('error', `Sync Rejected (HTTP ${res.status}): ${data.message || 'Unauthorized'}`, data);
      }
    } catch (err: unknown) {
      addLog('error', `Network Error during Sync: ${getErrorMessage(err, 'Unknown network error', true)}`);
    } finally {
      setLoading(false);
    }
  };

  // Test 2: Validate License Token
  const handleValidateLicense = async () => {
    const tokenToValidate = syncResult?.token || extractedJwt;
    if (!tokenToValidate) {
      addLog('error', 'Validate Failed: No JWT token available (Sync first or provide fallbackJwt).');
      return;
    }

    setLoading(true);
    addLog('info', `Initiating POST /api/public/validate-license for Domain [${domainInput}]...`);

    try {
      const res = await fetch('/api/public/validate-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenToValidate, domain: domainInput })
      });

      const data = await res.json();
      setValidateResult(data);

      if (data.revoked) {
        addLog('warning', `License Validation Status: REVOKED! Reason: ${data.reason}`, data);
      } else {
        addLog('success', 'License Validation Status: ACTIVE & VALID!', data);
      }
    } catch (err: unknown) {
      addLog('error', `Network Error during Validation: ${getErrorMessage(err, 'Unknown network error', true)}`);
    } finally {
      setLoading(false);
    }
  };

  // Test 3: Run Full SDK Lifecycle
  const handleRunFullTest = async () => {
    addLog('info', '--- Starting Full Trikomi SDK Initialization Test ---');
    await handleSyncLicense();
    await handleValidateLicense();
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    const disposeThemeReaction = reaction(
      () => appStore.theme,
      (theme) => {
        scene.background = new THREE.Color(theme === 'dark' ? '#010206' : '#0f172a');
      },
      { fireImmediately: true }
    );

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.5, 4.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // --- ORBIT CONTROLS ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2.5;
    controls.maxDistance = 10;

    // --- POST PROCESSING (BLOOM) ---
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.8,  // Bloom strength
      0.35, // Bloom radius
      0.25  // Bloom threshold
    );
    composer.addPass(bloomPass);

    // --- ENVIRONMENT MAP (HDRI) ---
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    new RGBELoader().load('/studio_small_09_1k.hdr', (texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.offset.set(0.5, 0);
      const envMap = pmremGenerator.fromEquirectangular(texture).texture;
      scene.environment = envMap;
      scene.environmentRotation.set(0, Math.PI, 0);
      texture.dispose();
      pmremGenerator.dispose();
    });

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.1);
    scene.add(ambientLight);

    const blueLight = new THREE.PointLight('#00f2fe', 10, 15);
    blueLight.position.set(-3, 2, 3);
    scene.add(blueLight);

    const magentaLight = new THREE.PointLight('#ff0844', 10, 15);
    magentaLight.position.set(3, 2, 3);
    scene.add(magentaLight);

    // --- SHARED GLOW TEXTURE ---
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32; dotCanvas.height = 32;
    const dCtx = dotCanvas.getContext('2d')!;
    const gradient = dCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)'); 
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)'); 
    dCtx.fillStyle = gradient;
    dCtx.fillRect(0, 0, 32, 32);
    const swarmTexture = new THREE.CanvasTexture(dotCanvas);

    // --- 3D ROUNDED CUBE TILES (INSTANCED MESH) ---
    const envGeometries: THREE.BufferGeometry[] = [];
    const envMaterials: THREE.Material[] = [];
    const envGroup = new THREE.Group();
    scene.add(envGroup);

    const tileGeo = new RoundedBoxGeometry(0.95, 0.15, 0.95, 4, 0.06);
    tileGeo.computeBoundingBox();
    tileGeo.computeBoundingSphere();
    tileGeo.boundingSphere!.radius = 25.0; 
    envGeometries.push(tileGeo);

    const tileMat = new THREE.MeshPhysicalMaterial({
      color: 0x050811,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9,
      ior: 1.5,
      thickness: 0.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.85
    });
    envMaterials.push(tileMat);

    const floorSize = 30;
    const totalTiles = floorSize * floorSize;
    const floorInstancedMesh = new THREE.InstancedMesh(tileGeo, tileMat, totalTiles);
    floorInstancedMesh.raycast = () => {};

    const dummy = new THREE.Object3D();
    let index = 0;
    const halfSize = floorSize / 2;

    for (let x = 0; x < floorSize; x++) {
      for (let z = 0; z < floorSize; z++) {
        const posX = (x - halfSize) * 1.05;
        const posZ = (z - halfSize) * 1.05;
        const posY = -0.075;

        dummy.position.set(posX, posY, posZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();

        floorInstancedMesh.setMatrixAt(index++, dummy.matrix);
      }
    }
    floorInstancedMesh.instanceMatrix.needsUpdate = true;
    envGroup.add(floorInstancedMesh);

    // Underlying Glow Plane
    const glowPlaneGeo = new THREE.PlaneGeometry(floorSize * 1.05, floorSize * 1.05);
    envGeometries.push(glowPlaneGeo);
    const glowPlaneMat = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      transparent: true,
      opacity: 0.04,
      side: THREE.DoubleSide
    });
    envMaterials.push(glowPlaneMat);
    const glowPlane = new THREE.Mesh(glowPlaneGeo, glowPlaneMat);
    glowPlane.rotation.x = -Math.PI / 2;
    glowPlane.position.y = -0.16;
    envGroup.add(glowPlane);

    // --- PARTICLE SWARM ---
    const particleCount = 800;
    const swarmGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 5 + 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      velocities[i * 3] = (Math.random() - 0.5) * 0.005;
      velocities[i * 3 + 1] = Math.random() * 0.003 + 0.001;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.005;
    }

    swarmGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const swarmMat = new THREE.PointsMaterial({
      size: 0.15,
      map: swarmTexture,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0x00f2fe
    });

    const swarm = new THREE.Points(swarmGeo, swarmMat);
    scene.add(swarm);

    // Spark Particles
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(20 * 3);
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.08,
      map: swarmTexture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xffffff
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparkPoints);

    // --- RAYCASTER MOUSE INTERACTION ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(-999, -999);

    const onPointerMove = (event: PointerEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove);

    // --- ANIMATION LOOP ---
    const clock = new THREE.Clock();

    const animate = () => {
      const time = clock.getElapsedTime();

      controls.update();

      // Mouse Raycasting against invisible plane
      const planeIntersection = new THREE.Vector3();
      const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      raycaster.setFromCamera(mouse, camera);
      raycaster.ray.intersectPlane(floorPlane, planeIntersection);

      // Animate Particles
      const posAttr = swarmGeo.attributes.position as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3] += velocities[i * 3];
        posArray[i * 3 + 1] += velocities[i * 3 + 1];
        posArray[i * 3 + 2] += velocities[i * 3 + 2];

        if (posArray[i * 3 + 1] > 6) {
          posArray[i * 3 + 1] = 0.2;
          posArray[i * 3] = (Math.random() - 0.5) * 20;
          posArray[i * 3 + 2] = (Math.random() - 0.5) * 20;
        }
      }
      posAttr.needsUpdate = true;

      // Animate Lights
      blueLight.position.x = Math.sin(time * 0.5) * 4;
      blueLight.position.z = Math.cos(time * 0.5) * 4;

      magentaLight.position.x = Math.cos(time * 0.3) * 4;
      magentaLight.position.z = Math.sin(time * 0.3) * 4;

      composer.render();
    };

    renderer.setAnimationLoop(animate);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      disposeThemeReaction();
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
      composer.dispose();
      swarmGeo.dispose();
      swarmMat.dispose();
      swarmTexture.dispose();
      controls.dispose();
      envGeometries.forEach(g => g.dispose());
      envMaterials.forEach(m => m.dispose());
      sparkGeo.dispose();
    };
  }, []);

  return (
    <div className="vs-playground">
      <Navbar />

      {/* 3D Canvas Background Container */}
      <div ref={containerRef} className="vs-playground__canvas" />

      {/* Trikomi SDK Testing Interface Glass Overlay */}
      <div className="vs-playground__layout">
        {/* Left Control Panel: Config Input & Controls */}
        <div className="vs-playground__panel">
          <div>
            <Badge variant="accent">SDK LICENSE PLAYGROUND</Badge>
            <h2 style={{ margin: '0.65rem 0 0', fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Trikomi License Tester
            </h2>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Paste JS snippet from dashboard to test live domain normalization, JWT validation &amp; offline fallbacks.
            </p>
          </div>

          {/* JS Config Snippet Textarea */}
          <Textarea
            label="Paste JS Config Snippet"
            rows={5}
            className="vs-playground__code"
            value={configInput}
            onChange={(e) => setConfigInput(e.target.value)}
          />

          {/* Extracted Key Badges */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Extracted API Key:</span>
              <strong style={{ color: extractedApiKey ? 'var(--status-success-text)' : 'var(--status-error-text)' }}>
                {extractedApiKey ? `${extractedApiKey.slice(0, 16)}...` : 'Not Found'}
              </strong>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Offline JWT Fallback:</span>
              <strong style={{ color: extractedJwt ? 'var(--status-success-text)' : 'var(--text-subtle)' }}>
                {extractedJwt ? 'Detected' : 'None'}
              </strong>
            </div>
          </div>

          {/* Domain Hostname Override Input */}
          <Input
            label="Simulate Hostname / Domain"
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="e.g. localhost, mybrand.co.uk, test.com"
          />

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.25rem' }}>
            <Button
              type="button"
              variant="primary"
              fullWidth
              onClick={handleRunFullTest}
              disabled={loading}
            >
              {loading ? 'Running SDK Diagnostics...' : '🚀 Run Full SDK Test (Sync + Validate)'}
            </Button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSyncLicense}
                disabled={loading}
              >
                1. Sync License
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleValidateLicense}
                disabled={loading}
              >
                2. Validate Token
              </Button>
            </div>
          </div>
        </div>

        {/* Right Output Panel: Decoded Claims & Real-time Console Logs */}
        <div className="vs-playground__output">
          {/* JWT Claims Breakdown Card */}
          {jwtClaims && (
            <div className="vs-playground__panel" style={{ borderColor: 'var(--accent-cyan)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-cyan)', letterSpacing: '0.1em' }}>
                🔑 DECODED ES256 TOKEN CLAIMS
              </div>
              <div className="vs-playground__claims-grid">
                <div className="vs-playground__claim-box">
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Key ID (kid):</div>
                  <strong style={{ color: 'var(--accent-2)' }}>{jwtClaims.kid || 'N/A'}</strong>
                </div>
                <div className="vs-playground__claim-box">
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Trial Account (b):</div>
                  <strong style={{ color: jwtClaims.b ? 'var(--status-warning-text)' : 'var(--status-success-text)' }}>
                    {jwtClaims.b ? 'YES (Trial)' : 'NO (Paid)'}
                  </strong>
                </div>
                <div className="vs-playground__claim-box">
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Expires (e):</div>
                  <strong style={{ color: 'var(--accent-cyan)' }}>
                    {jwtClaims.e ? new Date(jwtClaims.e * 1000).toLocaleDateString() : 'N/A'}
                  </strong>
                </div>
              </div>

              <div style={{ fontSize: '0.75rem' }}>
                <div style={{ color: 'var(--text-muted)', marginBottom: '0.35rem' }}>Allowed Domains (d):</div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {jwtClaims.d?.map((dom: string, i: number) => (
                    <Badge key={i} variant="accent">{dom}</Badge>
                  ))}
                </div>
              </div>

              <div style={{ fontSize: '0.75rem' }}>
                <div style={{ color: 'var(--text-muted)', marginBottom: '0.35rem' }}>Granted Feature Codes (vst):</div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {jwtClaims.features?.map((code: string, i: number) => (
                    <Badge key={i}>{code}</Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Terminal Console Output */}
          <div className="vs-playground__panel vs-playground__console">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.65rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
                DIAGNOSTICS LOG CONSOLE
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={() => setLogs([])}>
                Clear Log
              </Button>
            </div>

            <div className="vs-playground__logs">
              {logs.length === 0 && (
                <div style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>
                  Ready. Paste JS config snippet and click &quot;Run Full SDK Test&quot; to initiate live diagnostics.
                </div>
              )}
              {logs.map((log, idx) => (
                <div key={idx} className={`vs-playground__log ${log.type !== 'info' ? `vs-playground__log--${log.type}` : ''}`}>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span>[{log.timestamp}]</span>
                    <span>{log.message}</span>
                  </div>
                  {log.details && (
                    <pre>{JSON.stringify(log.details, null, 2)}</pre>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
