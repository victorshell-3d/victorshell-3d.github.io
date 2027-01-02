import { useEffect, useRef, useState, useCallback } from 'react';
import type * as THREE from 'three';
import {
  ThreeViewer,
  OrbitControlsPlugin,
  EnvironmentPlugin,
  DiamondPlugin,
  DiamondTSLMaterial,
  JewelryBuilder,
  buildRing026,
  GLTFPlugin,
  AnimationPlugin,
  FloorPlugin,
  BloomPlugin,
  viewerStore,
  THREE as CoreTHREE,
  TSL,
  type SecureWasmSdk,
} from '@trikomi/core';

function createProceduralStudioEnvMap(width = 256, height = 128, phase = 0.384): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(width, height);
    const smoothstep = (e0: number, e1: number, x: number): number => {
      const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };
    for (let py = 0; py < height; py++) {
      const v = (py + 0.5) / height;
      const theta = v * Math.PI;
      const ry = Math.cos(theta);
      const sinT = Math.sin(theta);
      for (let px = 0; px < width; px++) {
        const u = (px + 0.5) / width;
        const phi = (u - 0.5) * Math.PI * 2;
        const rx = sinT * Math.cos(phi);
        const rz = sinT * Math.sin(phi);
        const a = Math.atan2(rz, rx) + phase;
        const h = ry + 0.18 * Math.sin(3 * a);
        let k = 0.025 + 0.35 * Math.pow(Math.abs(Math.sin(3 * a)), 6) + 0.55 * Math.max(h, 0);
        k += 2.6 * smoothstep(0.18, 0.21, h) * (1 - smoothstep(0.42, 0.54, h));
        k += 1.45 * Math.exp(-110 * Math.pow(Math.abs(h + 0.58), 2));
        k += 4.2 * Math.pow(Math.abs(Math.cos(2 * a + 0.3)), 48);
        const tone = (x: number): number => Math.min(255, Math.max(0, Math.round(255 * (1 - Math.exp(-x * 0.92)))));
        const idx = (py * width + px) * 4;
        img.data[idx] = tone(k * 1.0);
        img.data[idx + 1] = tone(k * 0.98);
        img.data[idx + 2] = tone(k * 0.95 + Math.max(k - 1, 0) * 0.18);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new CoreTHREE.CanvasTexture(canvas);
  tex.colorSpace = CoreTHREE.SRGBColorSpace;
  tex.mapping = CoreTHREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Minimal interface covering both standard Three.js color objects and
 * diamond shader color-uniform values that expose a `set`, `setStyle`, or `setHex` method.
 */
interface ThreeColorTarget {
  set?: (value: string) => void;
  setStyle?: (style: string) => void;
  setHex?: (hex: number) => void;
}

/**
 * Minimal interface covering standard Three.js materials (MeshStandardMaterial, etc.)
 * and custom diamond shader materials that may expose a `color.value` uniform or direct
 * `color` property alongside `uniforms`.
 */
interface HeroMaterialLike {
  name?: string;
  isDiamondMaterial?: boolean;
  needsUpdate?: boolean;
  metalness?: number;
  roughness?: number;
  color?: ThreeColorTarget & { value?: ThreeColorTarget };
  uniforms?: {
    color?: { value?: ThreeColorTarget };
  };
}

export const Hero = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ThreeViewer | null>(null);
  const goldMatRef = useRef<InstanceType<typeof CoreTHREE.MeshStandardNodeMaterial> | null>(null);
  const coloredDiamondMatsRef = useRef<DiamondTSLMaterial[]>([]);
  const pivotRef = useRef<THREE.Group | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const flashRender = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.needsRender = true;
  }, []);
  const [ringMetalColor, setRingMetalColor] = useState('#ffba59');
  const [diamondColor, setDiamondColor] = useState('#ffffff');
  const [showControls, setShowControls] = useState(true);

  const setThreeColor = useCallback((colorObj: ThreeColorTarget, colorHex: string) => {
    if (!colorObj) return;
    if (typeof colorObj.set === 'function') {
      colorObj.set(colorHex);
    } else if (typeof colorObj.setStyle === 'function') {
      colorObj.setStyle(colorHex);
    } else if (typeof colorObj.setHex === 'function') {
      colorObj.setHex(parseInt(colorHex.replace('#', '0x')));
    }
  }, []);

  const updateDiamondColor = useCallback((colorHex: string) => {
    if (coloredDiamondMatsRef.current.length > 0) {
      coloredDiamondMatsRef.current.forEach((m) => {
        m.color.value.set(colorHex);
        m.needsUpdate = true;
      });
      flashRender();
      return;
    }
    const viewer = viewerRef.current;
    if (!viewer) return;

    viewer.scene.traverse((child: THREE.Object3D) => {
      if ((child as THREE.Mesh).isMesh) {
        const nameLower = (child.name || '').toLowerCase();
        const isDiamondMesh = nameLower.includes('diamond') || nameLower.includes('stone') || nameLower.includes('gem');

        let hasDiamondMaterial = false;
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const mats: HeroMaterialLike[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const matName = (mat.name || '').toLowerCase();
            if (matName.includes('diamond') || matName.includes('stone') || mat.isDiamondMaterial || isDiamondMesh) {
              hasDiamondMaterial = true;
              break;
            }
          }
        }

        if (isDiamondMesh || hasDiamondMaterial) {
          if (mesh.material) {
            const mats: HeroMaterialLike[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((mat: HeroMaterialLike) => {
              if (mat.color && mat.color.value && (typeof mat.color.value.set === 'function' || typeof mat.color.value.setStyle === 'function')) {
                setThreeColor(mat.color.value, colorHex);
              } else if (mat.color && (typeof mat.color.set === 'function' || typeof mat.color.setStyle === 'function')) {
                setThreeColor(mat.color, colorHex);
              } else if (mat.uniforms && mat.uniforms.color && mat.uniforms.color.value) {
                setThreeColor(mat.uniforms.color.value, colorHex);
              }
              mat.needsUpdate = true;
            });
          }
        }
      }
    });

    flashRender();
  }, [setThreeColor, flashRender]);

  const updateMetalColor = useCallback((colorHex: string) => {
    if (goldMatRef.current) {
      goldMatRef.current.color.set(colorHex);
      goldMatRef.current.needsUpdate = true;
      flashRender();
      return;
    }
    const viewer = viewerRef.current;
    if (!viewer) return;

    viewer.scene.traverse((child: THREE.Object3D) => {
      if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material) {
        const mesh = child as THREE.Mesh;
        const mats: HeroMaterialLike[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat: HeroMaterialLike) => {
          if (
            (child.name && child.name.toLowerCase().includes('metal_ring')) ||
            (mat.name && mat.name.toLowerCase().includes('gold_white'))
          ) {
            if (mat.color) setThreeColor(mat.color, colorHex);
            mat.metalness = 1.0;
            mat.roughness = 0.1;
            mat.needsUpdate = true;
          }
        });
      }
    });

    flashRender();
  }, [setThreeColor, flashRender]);

  const handleMetalColorChange = (color: string) => {
    setRingMetalColor(color);
    updateMetalColor(color);
  };

  const handleDiamondColorChange = (color: string) => {
    setDiamondColor(color);
    updateDiamondColor(color);
  };

  useEffect(() => {
    // Skip 3D viewer initialization during SEO prerendering to prevent Puppeteer WebGL crashes
    if (window.__PRERENDER_INJECTED) {
      return;
    }

    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    const viewer = new ThreeViewer(canvasEl, viewerStore, {
      assetBaseUrl: '/assets/',
      enableOnDemandRendering: false,
      onAuthorized: () => {
        viewer.addPlugin(new DiamondPlugin());
        applyJewelryDiamonds(viewer.secureSdk);
        flashRender();
      }
    });

    // Exact Jewel Builder renderer & camera config
    if (viewer.renderer) {
      const maxDpr = window.innerWidth <= 992 ? 1 : 2;
      viewer.renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
      viewer.renderer.toneMapping = CoreTHREE.ACESFilmicToneMapping;
      viewer.renderer.toneMappingExposure = 1.15;
    }
    if (viewer.camera) {
      viewer.camera.fov = 32;
      viewer.camera.updateProjectionMatrix();
    }

    viewerStore.viewer = viewer;

    viewerRef.current = viewer;
    viewerStore.setBackgroundColor('transparent');

    const originalResize = viewer.handleResize;
    viewer.handleResize = () => {
      originalResize();
      const width = viewer.renderer.domElement.clientWidth || window.innerWidth;
      const height = viewer.renderer.domElement.clientHeight || window.innerHeight;

      // Adjust camera focus target based on viewport layout (only offset right on desktop side-by-side layout)
      if (window.innerWidth > 992 && width > height) {
        // Landscape desktop: Use camera viewport offset to push the ring right, keeping orbit target centered with margin from the right-edge dock
        viewer.camera.setViewOffset(width, height, -width * 0.19, 0, width, height);
      } else {
        // Stacked mobile/tablet or portrait: Center the viewport
        viewer.camera.clearViewOffset();
      }

      viewer.camera.updateProjectionMatrix();
    };

    // Execute once initially to apply the offset
    viewer.handleResize();

    // Initialize camera animation variables
    viewer.scene.userData.isAnimatingCamera = false;
    viewer.scene.userData.animTime = 0.0;
    viewer.scene.userData.startRadius = 4.711;
    viewer.scene.userData.startAlpha = 0.741;
    viewer.scene.userData.startTheta = 0.831;
    viewer.scene.userData.endRadius = 4.711;
    viewer.scene.userData.endAlpha = 0.741;
    viewer.scene.userData.endTheta = 0.831;

    // Pure GPU WebGPU TSL vertex point-cloud smoke formation + progressive per-region face reveal
    const uFormProgress = TSL.uniform(0.0);
    const uOriginLocal = TSL.uniform(new CoreTHREE.Vector3(0, 0, 0));
    const uRingRadius = TSL.uniform(0.25);
    const uMinY = TSL.uniform(0.0);
    const uHeightSpan = TSL.uniform(1.0);
    const uPivotWorldInv = TSL.uniform(new CoreTHREE.Matrix4());

    // Shared per-region face arrival curve (computed in pivot local space so rotation never drifts)
    const pLocalNode = uPivotWorldInv.mul(TSL.vec4(TSL.positionWorld, 1.0)).xyz;
    const faceNormY = TSL.clamp(pLocalNode.y.sub(uMinY).div(uHeightSpan), 0.0, 1.0);
    const faceAng = TSL.atan(pLocalNode.z, pLocalNode.x).add(Math.PI).div(Math.PI * 2.0);
    // Point cloud reaches rest around (delay + 0.18); faces fade smoothly from 0% -> 100% over [faceStart .. faceStart + 0.22]
    const faceStart = faceNormY.mul(0.42).add(faceAng.mul(0.12)).add(TSL.float(0.24));
    const faceAlpha = TSL.smoothstep(faceStart, faceStart.add(0.22), uFormProgress);

    const ringHolderRef: { current: THREE.Group | null } = { current: null };
    const cloudRef: { current: InstanceType<typeof CoreTHREE.Points> | null } = { current: null };

    const dissolveState = {
      value: 0,
      elapsed: 0,
      lastTime: performance.now(),
    };
    // Warm-up state: render both solid ring (heavy DiamondTSLMaterial) and point cloud
    // while canvas is hidden behind the "Initializing..." overlay so WebGPU compiles all
    // shader pipelines up front with zero mid-animation jerk.
    const warmupState = {
      diamondsReady: false,
      compileDone: false,
      framesRendered: 0,
      done: false,
      disposed: false,
      fallbackTimer: 0 as number,
      compileTimer: 0 as number,
    };
    const WARMUP_FRAMES = 1;
    const finishWarmup = () => {
      if (warmupState.done || warmupState.disposed) return;
      warmupState.done = true;
      window.clearTimeout(warmupState.fallbackTimer);
      window.clearTimeout(warmupState.compileTimer);
      // Reset animation cleanly to t = 0 before revealing canvas
      dissolveState.value = 0;
      dissolveState.elapsed = 0;
      dissolveState.lastTime = performance.now();
      uFormProgress.value = 0.0;
      if (pivotRef.current) {
        pivotRef.current.updateMatrixWorld(true);
        uPivotWorldInv.value.copy(pivotRef.current.matrixWorld).invert();
      }
      if (ringHolderRef.current) {
        ringHolderRef.current.visible = true;
        ringHolderRef.current.scale.setScalar(1);
      }
      if (cloudRef.current) cloudRef.current.visible = false;
      setIsInitializing(false);
    };
    warmupState.fallbackTimer = window.setTimeout(finishWarmup, 400);
    setIsInitializing(true);
    const easeInOutSine = (t: number): number => -(Math.cos(Math.PI * t) - 1) / 2;

    viewer.scene.onBeforeRender = () => {
      const now = performance.now();
      const dt = Math.min(0.033, Math.max(0.001, (now - dissolveState.lastTime) / 1000));
      dissolveState.lastTime = now;

      if (pivotRef.current) {
        pivotRef.current.updateMatrixWorld(true);
        uPivotWorldInv.value.copy(pivotRef.current.matrixWorld).invert();
      }

      // Hold both solid ring and point cloud visible behind the overlay until shaders compile
      if (!warmupState.done) {
        // Use uFormProgress = 1.0 during warm-up so full solid faces render through the pipeline
        uFormProgress.value = 1.0;
        if (ringHolderRef.current) {
          ringHolderRef.current.visible = true;
          ringHolderRef.current.scale.setScalar(1);
        }
        if (cloudRef.current) cloudRef.current.visible = true;
        if (warmupState.framesRendered >= WARMUP_FRAMES) {
          finishWarmup();
        } else {
          warmupState.framesRendered += 1;
        }
        return;
      }

      const ud = viewer.scene.userData;
      const HOLD_HIDDEN = 0.1;
      const FORM_DUR = 2.4;

      // Play once (no loop): 0.6s hold -> 6.5s smoke forms ring -> stay solid forever
      dissolveState.elapsed = Math.min(HOLD_HIDDEN + FORM_DUR, dissolveState.elapsed + dt);
      if (dissolveState.elapsed < HOLD_HIDDEN) {
        dissolveState.value = 0.0;
      } else {
        dissolveState.value = Math.min(1.0, (dissolveState.elapsed - HOLD_HIDDEN) / FORM_DUR);
      }

      const eased = easeInOutSine(dissolveState.value);
      const pVal = eased < 0.002 ? 0 : eased > 0.998 ? 1 : eased;
      uFormProgress.value = pVal;

      // Start auto-rotation smoothly at 90% of animation time, full speed by 100%
      if (dissolveState.value >= 0.9 && pivotRef.current) {
        const rotT = Math.min(1.0, (dissolveState.value - 0.9) / 0.1);
        const rotEase = rotT * rotT * (3.0 - 2.0 * rotT);
        pivotRef.current.rotation.y += 0.0025 * rotEase;
      }

      // Apply heavy DiamondTSLMaterial after formation animation finishes
      if (dissolveState.value >= 1.0 && !warmupState.diamondsReady && viewer.secureSdk) {
        applyJewelryDiamonds(viewer.secureSdk);
      }

      // Update pivot inverse world matrix after rotating so face reveal stays locked to ring geometry
      if (pivotRef.current) {
        pivotRef.current.updateMatrixWorld(true);
        uPivotWorldInv.value.copy(pivotRef.current.matrixWorld).invert();
      }

      // Strictly pVal-driven cross-handoff: ringHolder stays visible=true and scale=1 always;
      // individual faces fade in smoothly via opacityNode + alphaTest while cloud fades out locally.
      if (ringHolderRef.current) {
        ringHolderRef.current.visible = true;
        ringHolderRef.current.scale.setScalar(1);
      }
      if (cloudRef.current) {
        cloudRef.current.visible = pVal > 0.002 && pVal < 0.999;
      }

      const controlsPlugin = viewer.getPlugin(OrbitControlsPlugin);
      if (controlsPlugin && controlsPlugin.controls) {
        const az = controlsPlugin.controls.getAzimuthalAngle();
        if (viewer.scene.environmentRotation) {
          viewer.scene.environmentRotation.y = Math.PI + az;
        }
      }
      if (ud.isAnimatingCamera && viewer.camera) {
        ud.animTime += 0.015; // smooth speed: ~1.1s
        if (ud.animTime >= 1.0) {
          ud.animTime = 1.0;
          ud.isAnimatingCamera = false;
        }

        // Cosine easing (ease-in-out)
        const ease = (1.0 - Math.cos(ud.animTime * Math.PI)) / 2.0;

        // Interpolate polar / spherical coordinates
        const currentAlpha = ud.startAlpha + (ud.endAlpha - ud.startAlpha) * ease;
        const currentTheta = ud.startTheta + (ud.endTheta - ud.startTheta) * ease;
        const currentRadius = ud.startRadius + (ud.endRadius - ud.startRadius) * ease;

        // Set camera position using Three's Spherical class helper
        const spherical = new CoreTHREE.Spherical(currentRadius, currentTheta, currentAlpha);
        const controlsPlugin = viewer.getPlugin(OrbitControlsPlugin);
        if (controlsPlugin && controlsPlugin.controls) {
          const target = controlsPlugin.controls.target;
          viewer.camera.position.setFromSpherical(spherical).add(target);
          viewer.camera.lookAt(target);
          controlsPlugin.controls.update();
        } else {
          viewer.camera.lookAt(0, 0, 0);
        }
      }
    };

    const envPlugin = new EnvironmentPlugin();
    envPlugin.useEnvAsBackground = false;
    envPlugin.rotation = Math.PI;
    viewer.addPlugin(new OrbitControlsPlugin());
    viewer.addPlugin(envPlugin);
    viewer.addPlugin(new GLTFPlugin());
    viewer.addPlugin(new AnimationPlugin());
    viewer.addPlugin(new FloorPlugin());
    const bloomPlugin = new BloomPlugin();
    bloomPlugin.enabled = true;
    bloomPlugin.strength = 0.16;
    bloomPlugin.radius = 0.25;
    bloomPlugin.threshold = 0.9;
    viewer.addPlugin(bloomPlugin);



    // Exact jewelry-configurator setup: procedural studio env + gold + DiamondTSLMaterial
    const studioEnvTex = createProceduralStudioEnvMap();
    viewer.scene.environment = studioEnvTex;

    const hemiLight = new CoreTHREE.HemisphereLight(0xfff7e6, 0x201d28, 0.6);
    const keyLight = new CoreTHREE.DirectionalLight(0xfff2dc, 1.4);
    keyLight.position.set(16, 20, 18);
    const rimLight = new CoreTHREE.DirectionalLight(0xc8d8ff, 0.9);
    rimLight.position.set(-18, 12, -16);
    viewer.scene.add(hemiLight, keyLight, rimLight);

    const goldMat = new CoreTHREE.MeshStandardNodeMaterial({
      color: '#ffba59',
      metalness: 1,
      roughness: 0.14,
      envMapIntensity: 1.45,
      transparent: true,
      alphaTest: 0.01,
      depthWrite: true,
    });
    goldMat.opacityNode = faceAlpha;
    goldMatRef.current = goldMat;

    const baseDiamondMat = new CoreTHREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true });
    const baseColoredMat = new CoreTHREE.MeshStandardMaterial({ color: '#3026d1', flatShading: true });

    const builder = new JewelryBuilder({
      gold: goldMat,
      diamond: baseDiamondMat,
      coloredGem: baseColoredMat,
    });
    const ringGeoStart = performance.now();
    buildRing026(builder);
    const builtRing = builder.build();
    console.log(`[Hero] Ring026 geometry generation: ${(performance.now() - ringGeoStart).toFixed(1)}ms`);
    const ringRoot = builtRing.root;
    ringRoot.updateMatrixWorld(true);

    // Ground upright solo ring directly on Y = 0 over the reflective FloorPlugin floor
    const ringBox = new CoreTHREE.Box3().setFromObject(ringRoot);
    const ringCenter = new CoreTHREE.Vector3();
    const ringSize = new CoreTHREE.Vector3();
    ringBox.getCenter(ringCenter);
    ringBox.getSize(ringSize);
    const ringMaxDim = Math.max(ringSize.x, ringSize.y, ringSize.z, 0.3);

    const pivot = new CoreTHREE.Group();
    pivot.name = 'HeroRingPivot';
    pivotRef.current = pivot;

    // Native RING_026_DESIGN orientation (matches apps/jewelry-configurator)
    const ringHolder = new CoreTHREE.Group();
    ringHolder.name = 'RingHolder';
    ringRoot.position.sub(ringCenter);
    ringHolder.add(ringRoot);
    pivot.add(ringHolder);

    // Ground the rotated ring cleanly onto Y = 0
    ringHolderRef.current = ringHolder;
    pivot.updateMatrixWorld(true);
    const seatedBox = new CoreTHREE.Box3().setFromObject(pivot);
    if (!seatedBox.isEmpty()) {
      ringHolder.position.y -= seatedBox.min.y;
    }
    pivot.updateMatrixWorld(true);
    const groundedBox = new CoreTHREE.Box3().setFromObject(pivot);
    const groundedCenter = new CoreTHREE.Vector3();
    groundedBox.getCenter(groundedCenter);
    uOriginLocal.value.set(0, Math.max(0.02, groundedCenter.y - ringMaxDim * 0.42), 0);
    uRingRadius.value = ringMaxDim * 0.55;

    // Sample vertices directly from the ring meshes into a pure GPU smoke-formation point cloud
    const sampledPositions: number[] = [];
    const sampledColors: number[] = [];
    const sampledDelays: number[] = [];
    const sampledSeeds: number[] = [];
    const invPivotMatrix = new CoreTHREE.Matrix4().copy(pivot.matrixWorld).invert();
    const tmpVert = new CoreTHREE.Vector3();
    const cGoldPt = new CoreTHREE.Color('#ffd074');
    const cWhitePt = new CoreTHREE.Color('#f0f7ff');
    const cTanzanitePt = new CoreTHREE.Color('#9a8cff');
    const minY = groundedBox.min.y;
    const heightSpan = Math.max(0.001, groundedBox.max.y - groundedBox.min.y);
    uMinY.value = minY;
    uHeightSpan.value = heightSpan;
    uPivotWorldInv.value.copy(pivot.matrixWorld).invert();

    let totalVerts = 0;
    ringRoot.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.geometry?.attributes?.position) {
        totalVerts += m.geometry.attributes.position.count;
      }
    });
    const maxTargetPoints = 11000;
    const stride = Math.max(1, Math.floor(totalVerts / maxTargetPoints));

    let vCursor = 0;
    ringRoot.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const posAttr = mesh.geometry?.attributes?.position;
      if (!posAttr) return;
      const isColoredGem = mesh.material === baseColoredMat;
      const isWhiteGem = mesh.material === baseDiamondMat;
      const ptColor = isColoredGem ? cTanzanitePt : isWhiteGem ? cWhitePt : cGoldPt;
      const localStride = isColoredGem ? Math.max(1, Math.floor(stride * 0.5)) : stride;

      for (let i = 0; i < posAttr.count; i += localStride) {
        tmpVert.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(invPivotMatrix);
        sampledPositions.push(tmpVert.x, tmpVert.y, tmpVert.z);
        sampledColors.push(ptColor.r, ptColor.g, ptColor.b);

        const normY = Math.max(0, Math.min(1, (tmpVert.y - minY) / heightSpan));
        const ang = (Math.atan2(tmpVert.z, tmpVert.x) + Math.PI) / (Math.PI * 2);
        const seedHash = Math.sin((vCursor + 1) * 12.9898) * 43758.5453;
        const seed = seedHash - Math.floor(seedHash);
        const delay = Math.min(0.66, Math.max(0.0, normY * 0.42 + ang * 0.12 + seed * 0.12));
        sampledDelays.push(delay);
        sampledSeeds.push(seed);
        vCursor++;
      }
    });

    const cloudGeo = new CoreTHREE.BufferGeometry();
    cloudGeo.setAttribute('position', new CoreTHREE.Float32BufferAttribute(sampledPositions, 3));
    cloudGeo.setAttribute('aColor', new CoreTHREE.Float32BufferAttribute(sampledColors, 3));
    cloudGeo.setAttribute('aDelay', new CoreTHREE.Float32BufferAttribute(sampledDelays, 1));
    cloudGeo.setAttribute('aSeed', new CoreTHREE.Float32BufferAttribute(sampledSeeds, 1));

    const aDelay = TSL.attribute('aDelay', 'float');
    const aSeed = TSL.attribute('aSeed', 'float');
    const aColor = TSL.attribute('aColor', 'vec3');
    const span = TSL.float(0.18);
    const localP = TSL.clamp(uFormProgress.sub(aDelay).div(span), 0.0, 1.0);
    const oneMinus = TSL.float(1.0).sub(localP);
    const ease = TSL.float(1.0).sub(oneMinus.mul(oneMinus).mul(oneMinus));
    const arc = TSL.sin(localP.mul(Math.PI));

    // Start EVERY vertex at the exact single origin point -> swirl like smoke into its final ring vertex
    const basePos = TSL.mix(uOriginLocal, TSL.positionLocal, ease);
    const rel = basePos.sub(uOriginLocal);
    const swirlAngle = oneMinus.mul(oneMinus).mul(9.5).add(arc.mul(aSeed.sub(0.5)).mul(2.4));
    const ca = TSL.cos(swirlAngle);
    const sa = TSL.sin(swirlAngle);
    const rx = rel.x.mul(ca).sub(rel.z.mul(sa));
    const rz = rel.x.mul(sa).add(rel.z.mul(ca));
    const curlAmp = arc.mul(uRingRadius.mul(0.32));
    const cx = TSL.sin(aSeed.mul(6.283).add(localP.mul(5.0))).mul(curlAmp);
    const cz = TSL.cos(aSeed.mul(6.283).add(localP.mul(5.0))).mul(curlAmp);
    const cloudPosNode = uOriginLocal.add(TSL.vec3(rx.add(cx), rel.y, rz.add(cz)));

    // Completely hidden until moving; fade each point out as its corresponding face fades in
    const ptNormY = TSL.clamp(TSL.positionLocal.y.sub(uMinY).div(uHeightSpan), 0.0, 1.0);
    const ptAng = TSL.atan(TSL.positionLocal.z, TSL.positionLocal.x).add(Math.PI).div(Math.PI * 2.0);
    const ptFaceStart = ptNormY.mul(0.42).add(ptAng.mul(0.12)).add(TSL.float(0.24));
    const ptFadeOut = TSL.float(1.0).sub(TSL.smoothstep(ptFaceStart, ptFaceStart.add(0.18), uFormProgress));
    const ptVis = TSL.smoothstep(TSL.float(0.01), TSL.float(0.06), localP);
    const cloudOpacity = ptVis.mul(ptFadeOut).mul(0.95);
    const cloudColor = aColor.mul(TSL.float(1.0).add(arc.mul(2.2))).add(TSL.color(0xffffff).mul(arc.mul(0.75)));

    const cloudMat = new CoreTHREE.PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: CoreTHREE.AdditiveBlending,
      size: 2.6,
    });
    cloudMat.positionNode = cloudPosNode;
    cloudMat.colorNode = cloudColor;
    cloudMat.opacityNode = cloudOpacity;

    const ringCloud = new CoreTHREE.Points(cloudGeo, cloudMat);
    ringCloud.name = 'HeroRingSmokeCloud';
    ringCloud.frustumCulled = false;
    cloudRef.current = ringCloud;
    pivot.add(ringCloud);
    // Keep both solid ring and cloud visible initially so WebGPU compiles all shaders during warm-up
    ringHolder.visible = true;
    ringCloud.visible = true;

    viewer.scene.add(pivot);
    viewerStore.setActiveModelName('Tanzanite Ring V2');

    const createdDiamondMats: DiamondTSLMaterial[] = [];
    coloredDiamondMatsRef.current = [];
    function applyJewelryDiamonds(secureSdk: SecureWasmSdk) {
      createdDiamondMats.forEach((m) => m.dispose());
      createdDiamondMats.length = 0;
      coloredDiamondMatsRef.current = [];

      const byKey = new Map<string, DiamondTSLMaterial>();
      ringRoot.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const isWhite = mesh.material === baseDiamondMat;
        const isColored = mesh.material === baseColoredMat;
        if (!isWhite && !isColored) return;
        const geo = mesh.geometry;
        if (!geo || !geo.isBufferGeometry) return;
        const key = `${isColored ? 'c' : 'w'}:${geo.uuid}`;
        let mat = byKey.get(key);
        if (!mat) {
          if (!geo.boundingSphere) geo.computeBoundingSphere();
          const bs = geo.boundingSphere;
          mat = new DiamondTSLMaterial({ secureSdk });
          if (isColored) {
            // Exact RING_026_DESIGN tanzanite center gem from apps/jewelry-configurator
            mat.color.value.setRGB(0.19, 0.15, 0.82);
            mat.refractiveIndex.value = 1.77;
            mat.dispersion.value = 0.45;
            mat.envIntensity.value = 1.35;
            coloredDiamondMatsRef.current.push(mat);
          } else {
            // Exact white pave diamonds from apps/jewelry-configurator
            mat.color.value.setHex(0xffffff);
            mat.refractiveIndex.value = 2.417;
            mat.dispersion.value = 1.5;
            mat.envIntensity.value = 1.45;
          }
          if (bs) {
            mat.radius.value = Math.max(0.001, bs.radius);
            mat.localCenterOffset.value.copy(bs.center);
          }
          mat.envMapNode.value = studioEnvTex;
          mat.useEnv.value = 1.0;
          mat.transparent = true;
          mat.alphaTest = 0.01;
          mat.depthWrite = true;
          mat.opacityNode = faceAlpha;
          byKey.set(key, mat);
          createdDiamondMats.push(mat);
        }
        obj.material = mat;
      });
      // Restart warm-up and explicitly pre-compile all WebGPU pipelines with real DiamondTSLMaterial attached
      warmupState.diamondsReady = true;
      warmupState.compileDone = false;
      warmupState.framesRendered = 0;
      if (ringHolderRef.current) {
        ringHolderRef.current.visible = true;
        ringHolderRef.current.scale.setScalar(1);
      }
      if (cloudRef.current) {
        cloudRef.current.visible = true;
      }
      const renderer = viewer.renderer;
      if (renderer && typeof renderer.compileAsync === 'function') {
        // Yield briefly to the event loop so header & button clicks stay responsive
        warmupState.compileTimer = window.setTimeout(() => {
          if (warmupState.disposed) return;
          renderer.compileAsync(viewer.scene, viewer.camera)
            .catch(() => {
              // Fall through to frame-based warm-up even if compileAsync rejects
            })
            .finally(() => {
              if (!warmupState.disposed) {
                warmupState.compileDone = true;
              }
            });
        }, 16);
      } else {
        warmupState.compileDone = true;
      }
    }

    // Deferred: applyJewelryDiamonds runs inside onBeforeRender once dissolveState.value >= 1.0

    const controlsPlugin = viewer.getPlugin(OrbitControlsPlugin);
    let cleanupZoomGate: (() => void) | null = null;
    if (controlsPlugin && controlsPlugin.controls) {
      controlsPlugin.controls.enableDamping = true;
      controlsPlugin.controls.dampingFactor = 0.06;
      controlsPlugin.controls.enableZoom = false;
      const seatedCenter = new CoreTHREE.Vector3();
      new CoreTHREE.Box3().setFromObject(pivot).getCenter(seatedCenter);
      controlsPlugin.controls.target.set(0, seatedCenter.y, 0);
      // Exact RING_026_DESIGN.camera viewing direction [-0.58, 0.19, 0.51]
      const dir = new CoreTHREE.Vector3(-0.58, 0.19, 0.51).normalize();
      const dist = ringMaxDim * 3.4;
      viewer.camera.position.copy(seatedCenter).addScaledVector(dir, dist);
      viewer.camera.lookAt(0, seatedCenter.y, 0);
      controlsPlugin.controls.update();

      // Enable OrbitControls zoom ONLY when:
      // - Desktop mouse/pen is raycast-hitting the 3D ring model (so wheel scrolls the page elsewhere).
      // - Touch devices use a 2-finger pinch (tracked in capture phase on canvasEl so enableZoom is
      //   updated BEFORE OrbitControls._onTouchStart runs and initializes _dollyStart).
      const raycaster = new CoreTHREE.Raycaster();
      const ndc = new CoreTHREE.Vector2();
      const dom = viewer.renderer.domElement;
      const activeTouchIds = new Set<number>();
      const onPointerDownZoomGate = (e: PointerEvent) => {
        if (e.pointerType !== 'touch') return;
        activeTouchIds.add(e.pointerId);
        controlsPlugin.controls.enableZoom = activeTouchIds.size >= 2;
      };
      const onPointerUpZoomGate = (e: PointerEvent) => {
        if (e.pointerType !== 'touch') return;
        activeTouchIds.delete(e.pointerId);
        controlsPlugin.controls.enableZoom = activeTouchIds.size >= 2;
      };
      const onPointerMoveZoomGate = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const rect = dom.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, viewer.camera);
        const hits = raycaster.intersectObject(pivot, true);
        controlsPlugin.controls.enableZoom = hits.length > 0;
      };
      const onPointerLeaveZoomGate = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        controlsPlugin.controls.enableZoom = false;
      };
      canvasEl.addEventListener('pointerdown', onPointerDownZoomGate, { capture: true, passive: true });
      canvasEl.addEventListener('pointerup', onPointerUpZoomGate, { capture: true, passive: true });
      canvasEl.addEventListener('pointercancel', onPointerUpZoomGate, { capture: true, passive: true });
      dom.addEventListener('pointermove', onPointerMoveZoomGate, { passive: true });
      dom.addEventListener('pointerleave', onPointerLeaveZoomGate, { passive: true });
      cleanupZoomGate = () => {
        canvasEl.removeEventListener('pointerdown', onPointerDownZoomGate, { capture: true });
        canvasEl.removeEventListener('pointerup', onPointerUpZoomGate, { capture: true });
        canvasEl.removeEventListener('pointercancel', onPointerUpZoomGate, { capture: true });
        dom.removeEventListener('pointermove', onPointerMoveZoomGate);
        dom.removeEventListener('pointerleave', onPointerLeaveZoomGate);
      };
    }

    const preventDefaults = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    const handleDrop = (event: DragEvent) => {
      preventDefaults(event);
      if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
        const file = event.dataTransfer.files[0];
        if (file.name.endsWith('.glb') || file.name.endsWith('.gltf')) {
          const url = URL.createObjectURL(file);
          const gltfPlugin = viewer.getPlugin(GLTFPlugin);
          if (gltfPlugin && gltfPlugin.loadModel) {
            gltfPlugin.loadModel(url, `${file.name}_${Date.now()}`);
          } else {
            viewer.loadModelFromUrl(url);
          }
        }
      }
    };

    canvasEl.addEventListener('dragenter', preventDefaults);
    canvasEl.addEventListener('dragover', preventDefaults);
    canvasEl.addEventListener('dragleave', preventDefaults);
    canvasEl.addEventListener('drop', handleDrop);

    // Pause continuous 3D rendering when the hero canvas is scrolled offscreen
    // so mobile GPU/compositor can rasterize scrolled sections immediately.
    let isHeroPaused = false;
    const syncHeroPlayback = () => {
      if (warmupState.disposed || !warmupState.done) return;
      const rect = canvasEl.getBoundingClientRect();
      const offscreen = rect.bottom <= 0 || rect.top >= window.innerHeight;
      if (offscreen && !isHeroPaused) {
        isHeroPaused = true;
        viewer.pause();
      } else if (!offscreen && isHeroPaused) {
        isHeroPaused = false;
        dissolveState.lastTime = performance.now();
        viewer.play();
      }
    };
    window.addEventListener('scroll', syncHeroPlayback, { passive: true });
    window.addEventListener('resize', syncHeroPlayback, { passive: true });

    return () => {
      warmupState.disposed = true;
      window.removeEventListener('scroll', syncHeroPlayback);
      window.removeEventListener('resize', syncHeroPlayback);
      window.clearTimeout(warmupState.fallbackTimer);
      window.clearTimeout(warmupState.compileTimer);
      canvasEl.removeEventListener('dragenter', preventDefaults);
      canvasEl.removeEventListener('dragover', preventDefaults);
      canvasEl.removeEventListener('dragleave', preventDefaults);
      canvasEl.removeEventListener('drop', handleDrop);
      cleanupZoomGate?.();
      viewer.scene.remove(hemiLight, keyLight, rimLight, pivot);
      cloudGeo.dispose();
      cloudMat.dispose();
      cloudRef.current = null;
      ringHolderRef.current = null;
      createdDiamondMats.forEach((m) => m.dispose());
      coloredDiamondMatsRef.current = [];
      builtRing.dispose();
      pivotRef.current = null;
      goldMat.dispose();
      goldMatRef.current = null;
      baseDiamondMat.dispose();
      baseColoredMat.dispose();
      studioEnvTex.dispose();
      viewerStore.setActiveModelName('');
      viewerStore.viewer = null;
      viewer.dispose();
      viewerRef.current = null;
    };
  }, [updateDiamondColor, updateMetalColor]);

  return (
    <section className="hero-section" id="home">
      <div className="hero-stage">
        {/* 3D canvas container */}
        <div
          ref={canvasRef}
          id="Renderer"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
            outline: 'none',
            cursor: 'grab',
            pointerEvents: 'auto',
            touchAction: 'none',
            opacity: isInitializing ? 0 : 1,
            transition: 'opacity 0.55s ease',
          }}
        />

        {/* Shader Warm-up Overlay */}
        <div
          aria-live="polite"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            opacity: isInitializing ? 1 : 0,
            transition: 'opacity 0.45s ease',
          }}
        >
          <style>{`
            @keyframes heroInitSpin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            @keyframes heroInitDot {
              0%, 20% { opacity: 0.18; transform: translateY(0); }
              50% { opacity: 1; transform: translateY(-2px); }
              80%, 100% { opacity: 0.18; transform: translateY(0); }
            }
          `}</style>
          <div
            className="hero-init-badge"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 18px',
              borderRadius: '999px',
              border: '1px solid var(--glass-border)',
              background: 'rgba(12, 11, 18, 0.72)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: '0.82rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: '2px solid rgba(255, 255, 255, 0.18)',
                borderTopColor: 'var(--accent-1)',
                animation: 'heroInitSpin 0.85s linear infinite',
              }}
            />
            <span style={{ display: 'inline-flex', alignItems: 'baseline' }}>
              Initializing
              <span aria-hidden="true" style={{ display: 'inline-flex', gap: '3px', marginLeft: '4px' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-1)', animation: 'heroInitDot 1.2s ease-in-out infinite', animationDelay: '0s' }} />
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-1)', animation: 'heroInitDot 1.2s ease-in-out infinite', animationDelay: '0.2s' }} />
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-1)', animation: 'heroInitDot 1.2s ease-in-out infinite', animationDelay: '0.4s' }} />
              </span>
            </span>
          </div>
        </div>

        {/* Material Color Controls — vertically docked to the right side of the hero product preview */}
        <div
          className={`configurator-controls ${showControls ? '' : 'collapsed'}`}
          style={{
            opacity: isInitializing ? 0 : 1,
            pointerEvents: 'auto',
            transition: 'opacity 0.45s ease',
          }}
          aria-hidden={isInitializing}
        >
        {/* Collapse/Expand Toggle Tab on Left Edge */}
        <button
          type="button"
          className="configurator-toggle"
          onClick={() => setShowControls(!showControls)}
          title={showControls ? "Hide Controls" : "Show Controls"}
          aria-expanded={showControls}
          aria-label={showControls ? "Hide Material Controls" : "Show Material Controls"}
        >
          {showControls ? '❯' : '❮'}
        </button>

        <div className="configurator-controls__items">
          {/* Ring Metal Color Picker */}
          <div className="hero-dock-item">
            <span className="hero-dock-label">Metal</span>
            <label
              className="color-swatch-picker-label active"
              style={{ background: ringMetalColor }}
              title="Ring Metal Color"
            >
              <input
                type="color"
                value={ringMetalColor}
                onChange={(e) => handleMetalColorChange(e.target.value)}
                className="hero-dock-input"
              />
            </label>
          </div>

          {/* Diamond Color Picker */}
          <div className="hero-dock-item">
            <span className="hero-dock-label">Stone</span>
            <label
              className="color-swatch-picker-label active"
              style={{
                background: diamondColor === '#ffffff'
                  ? 'radial-gradient(circle, #ffffff 0%, #e0e0e0 70%, #b0b0b0 100%)'
                  : diamondColor
              }}
              title="Diamond Color"
            >
              <input
                type="color"
                value={diamondColor}
                onChange={(e) => handleDiamondColorChange(e.target.value)}
                className="hero-dock-input"
              />
            </label>
          </div>
        </div>
      </div>
      </div>

      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            Interactive <span className="gradient-text" style={{ background: 'linear-gradient(to right, var(--accent-1), var(--accent-2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>3D Commerce</span><br /> for Modern Retail.
          </h1>
          <p className="hero-desc">
            Cut returns and boost conversions with real-time 3D &amp; AR right in the browser—no apps or plugins required.
          </p>
          <div className="hero-actions">
            <a href="https://victorshell.com/trikomi-react-demo/" target="_blank" rel="noopener noreferrer" className="cta-button primary large">Launch Live 3D Demo</a>
            <a href="#pricing" className="cta-button secondary large">Start Free Pilot</a>
          </div>
          <div className="hero-integrations">
            <span className="hero-integrations__label">Works with:</span>
            <div className="hero-integrations__list">
              <span>Shopify</span>
              <span>•</span>
              <span>WooCommerce</span>
              <span>•</span>
              <span>Custom APIs</span>
            </div>
          </div>
        </div>

        {/* Product preview column spacer for desktop 3D framing */}
        <div className="hero-visual" aria-hidden="true" />
      </div>
    </section>
  );
};
