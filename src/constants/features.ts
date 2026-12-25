/**
 * SECURED FEATURE REGISTRY (VST MATRIX)
 * 
 * Technical IDs (VSTxxx) are the source of truth across the engine and licensing system.
 * This registry translates technical IDs into professional display names for the UI.
 */

export enum FeatureID {
  // Visual Core
  REALTIME_GI = 'VST001',
  SSR = 'VST002',
  PROGRESSIVE_SHADOWS = 'VST003',
  DIAMOND_SHADER = 'VST004',
  BLOOM_EFFECT = 'VST005',
  DOF_EFFECT = 'VST006',
  MESH_INSTANCING = 'VST007',
  STUDIO_RENDER = 'VST008',

  // Interface
  SCENE_HIERARCHY = 'VST101',
  MATERIAL_PANEL = 'VST102',
  AXIS_GIZMO = 'VST103',
  DECAL_PLACEMENT = 'VST104',
  DYNAMIC_TYPOGRAPHY = 'VST105',
  MATERIAL_SWAP = 'VST106',
  SPATIAL_LAYOUT = 'VST107',

  // Industry Specific
  FABRIC_LIBRARY = 'VST201',
  FOLD_SIMULATION = 'VST202',
  DIE_LINE_EXPORT = 'VST203',
  DIE_CUT_SUPPORT = 'VST204',
  GEOMETRY_SHAPES = 'VST205',
  FLOOR_PLAN_NAV = 'VST206',
  TECH_PACK_GEN = 'VST207',

  // AR Try-On
  AR_TRACKING = 'VST401',
  FRAME_OCCLUSION = 'VST402',
  COSMETIC_SIM = 'VST403',
  IPD_MEASUREMENT = 'VST404',
  FACE_WIDTH_CALC = 'VST405',
  SURFACE_TRACKING = 'VST406',

  // Immersive Spaces
  TELEPORT_TRANSITION = 'VST501',
  INFO_HOTSPOTS = 'VST502',
  SPATIAL_AUDIO = 'VST503',
  WHITE_LABEL_IFRAME = 'VST504',
  MULTIUSER_SYNC = 'VST505',
  PRESENTATION_STAGE = 'VST506',
  EXHIBITION_LAYOUTS = 'VST507',
  VIDEO_SCREENS = 'VST508',
  BIZ_CARD_EXCHANGE = 'VST509',
  LEAD_CAPTURE = 'VST510',
  LIVE_CHAT = 'VST511',

  // Assets & Infrastructure
  GLB_IO = 'VST901',
  VISITOR_ANALYTICS = 'VST902',
  ENGAGEMENT_HEATMAP = 'VST903',
  INQUIRY_FORMS = 'VST904',
  SECURE_DOCS = 'VST905',

  // Enterprise
  SOLUTIONS_ARCH = 'VST990',
  PRIVATE_CODEBASE = 'VST991',
  SCALABLE_DESIGN = 'VST992',
  PRIORITY_SUPPORT = 'VST993',
  TECH_STACK_DEPLOY = 'VST994',
}

export type FeatureStatus = 'PLANNED' | 'WIP' | 'ACTIVE';

/**
 * Metadata mapping for professional UI translation.
 */
export const FEATURE_METADATA: Record<string, { name: string; category: string; status: FeatureStatus }> = {
  [FeatureID.REALTIME_GI]: { name: 'Real-Time Global Illumination', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.SSR]: { name: 'High-Fidelity SSR', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.PROGRESSIVE_SHADOWS]: { name: 'Progressive Shadow Logic', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.DIAMOND_SHADER]: { name: 'Physically-Based Diamond Shader', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.BLOOM_EFFECT]: { name: 'Cinematic Bloom Post-Processing', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.DOF_EFFECT]: { name: 'Optical Depth of Field', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.MESH_INSTANCING]: { name: 'High-Density Mesh Instancing', category: 'Visual Core', status: 'ACTIVE' },
  [FeatureID.STUDIO_RENDER]: { name: 'High-Res Studio Render Export', category: 'Visual Core', status: 'ACTIVE' },

  [FeatureID.SCENE_HIERARCHY]: { name: 'Interactive Scene Explorer', category: 'Interface', status: 'ACTIVE' },
  [FeatureID.MATERIAL_PANEL]: { name: 'Pro Material Customizer', category: 'Interface', status: 'ACTIVE' },
  [FeatureID.AXIS_GIZMO]: { name: 'Advanced Axis Transform Controls', category: 'Interface', status: 'ACTIVE' },
  [FeatureID.DECAL_PLACEMENT]: { name: 'Physics-Aware Decal Placement', category: 'Interface', status: 'WIP' },
  [FeatureID.DYNAMIC_TYPOGRAPHY]: { name: 'Dynamic Typography Engine', category: 'Interface', status: 'ACTIVE' },
  [FeatureID.MATERIAL_SWAP]: { name: 'Instant Sublimation Swapping', category: 'Interface', status: 'ACTIVE' },
  [FeatureID.SPATIAL_LAYOUT]: { name: '3D Spatial Snapping Engine', category: 'Interface', status: 'WIP' },

  [FeatureID.FABRIC_LIBRARY]: { name: 'Physical Fabric Library', category: 'Industry Specific', status: 'ACTIVE' },
  [FeatureID.FOLD_SIMULATION]: { name: 'Real-Time 3D Folding Simulation', category: 'Industry Specific', status: 'PLANNED' },
  [FeatureID.DIE_LINE_EXPORT]: { name: 'Production Die Line Export', category: 'Industry Specific', status: 'ACTIVE' },
  [FeatureID.DIE_CUT_SUPPORT]: { name: 'Intelligent Die-Cut Templates', category: 'Industry Specific', status: 'PLANNED' },
  [FeatureID.GEOMETRY_SHAPES]: { name: 'Bespoke Geometric Support', category: 'Industry Specific', status: 'ACTIVE' },
  [FeatureID.FLOOR_PLAN_NAV]: { name: '3D Floor Plan Navigation', category: 'Industry Specific', status: 'ACTIVE' },
  [FeatureID.TECH_PACK_GEN]: { name: 'Automated Tech-Pack PDF', category: 'Industry Specific', status: 'WIP' },

  [FeatureID.AR_TRACKING]: { name: 'Retail-Grade Biometric Tracking', category: 'AR Try-On', status: 'ACTIVE' },
  [FeatureID.FRAME_OCCLUSION]: { name: 'Neural Frame Occlusion', category: 'AR Try-On', status: 'ACTIVE' },
  [FeatureID.COSMETIC_SIM]: { name: 'Virtual Cosmetic Simulation', category: 'AR Try-On', status: 'PLANNED' },
  [FeatureID.IPD_MEASUREMENT]: { name: 'Precision IPD Calculation', category: 'AR Try-On', status: 'ACTIVE' },
  [FeatureID.FACE_WIDTH_CALC]: { name: 'Automated Face Measurements', category: 'AR Try-On', status: 'ACTIVE' },
  [FeatureID.SURFACE_TRACKING]: { name: 'SLAM WebAR Surface Tracking', category: 'AR Try-On', status: 'ACTIVE' },

  [FeatureID.TELEPORT_TRANSITION]: { name: 'Cinematic Room Transitions', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.INFO_HOTSPOTS]: { name: 'Interactive Multimedia Hotspots', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.SPATIAL_AUDIO]: { name: 'Spatial Audio Integration', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.WHITE_LABEL_IFRAME]: { name: 'White-Labeled Deployment Suite', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.MULTIUSER_SYNC]: { name: 'Global Multi-User Social Sync', category: 'Immersive Spaces', status: 'WIP' },
  [FeatureID.PRESENTATION_STAGE]: { name: 'Virtual Presentation Engine', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.EXHIBITION_LAYOUTS]: { name: 'Interactive 3D Exhibition Layouts', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.VIDEO_SCREENS]: { name: 'Dynamic In-World Video Players', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.BIZ_CARD_EXCHANGE]: { name: 'Digital Business Card System', category: 'Immersive Spaces', status: 'PLANNED' },
  [FeatureID.LEAD_CAPTURE]: { name: 'Automated Lead Capture Tools', category: 'Immersive Spaces', status: 'ACTIVE' },
  [FeatureID.LIVE_CHAT]: { name: 'Integrated Peer Live Chat', category: 'Immersive Spaces', status: 'WIP' },

  [FeatureID.GLB_IO]: { name: 'Industry GLB/GLTF Import/Export', category: 'Assets & Infrastructure', status: 'ACTIVE' },
  [FeatureID.VISITOR_ANALYTICS]: { name: 'Real-Time Analytics Dashboard', category: 'Assets & Infrastructure', status: 'WIP' },
  [FeatureID.ENGAGEMENT_HEATMAP]: { name: '3D Engagement Heatmaps', category: 'Assets & Infrastructure', status: 'PLANNED' },
  [FeatureID.INQUIRY_FORMS]: { name: 'Custom 3D Inquiry Forms', category: 'Assets & Infrastructure', status: 'ACTIVE' },
  [FeatureID.SECURE_DOCS]: { name: 'Secure Resource Distribution', category: 'Assets & Infrastructure', status: 'ACTIVE' },

  [FeatureID.SOLUTIONS_ARCH]: { name: 'Solutions Architecture Consultation', category: 'Enterprise', status: 'ACTIVE' },
  [FeatureID.PRIVATE_CODEBASE]: { name: 'Performance-Optimized Codebase', category: 'Enterprise', status: 'ACTIVE' },
  [FeatureID.SCALABLE_DESIGN]: { name: 'Future-Proof Scalable Design', category: 'Enterprise', status: 'ACTIVE' },
  [FeatureID.PRIORITY_SUPPORT]: { name: 'Priority Engineering Support', category: 'Enterprise', status: 'ACTIVE' },
  [FeatureID.TECH_STACK_DEPLOY]: { name: 'Custom Tech Stack Deployment', category: 'Enterprise', status: 'PLANNED' },
};

export type FeatureKey = keyof typeof FeatureID;
