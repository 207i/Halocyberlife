
/* ============================================================
   HALOCYBERLIFE™

   BIOTREE STUDIO™ — V1.0
   PUBLIC ARCHITECTURAL VISUALIZATION ENGINE

   Original Concept & Development: Luis Amaya
   Development Branch: biotree-studio-dev
   Edition: Integrated Architectural Exhibition
   Date: December 3, 2026

   Compatible HTML: BioTree V3.1
   Rendering Library: Three.js r170

   Architecture Inspired by Life.

   One Tree.
   Multiple Systems.
   One Integrated Organism.

   © 2026 HaloCyberLife. All rights reserved.

   PUBLIC RELEASE RESTRICTIONS

   - Sanitized public GLB only.
   - No private engineering specifications.
   - No credentials or secret API keys.
   - No biometric information collection.
   - No physical equipment connections.

   ============================================================ */

'use strict';

// ============================================================
// 01 — STUDIO CONFIGURATION
// ============================================================

const STUDIO_VERSION = '1.0';

const MODEL_URL = '/assets/biotree/biotree-public.glb';

const MAX_PIXEL_RATIO = 1.75;

const STUDIO_NAME = 'HaloCyberLife | BioTree Studio';

// ============================================================
// 02 — PUBLIC BIOLOGICAL SYSTEMS
//
// These names form the connection between Blender
// and the public architectural exhibition.
//
// Only groups present in the exported GLB will be
// enabled in the Studio.
// ============================================================

const PUBLIC_SYSTEMS = [

  {
    id: 'BT_PUBLIC_EXTERIOR',
    label: 'Architectural Exterior',
    description:
      'The architectural skin of BioTree combines organic forms, material identity and human-centered public infrastructure.'
  },

  {
    id: 'BT_PUBLIC_SOLAR',
    label: 'Solar Canopy — Leaves',
    description:
      'Nature-inspired photovoltaic leaves investigate renewable electricity generation and architectural shading.'
  },

  {
    id: 'BT_PUBLIC_THERMAL_TANK',
    label: 'Thermal Heart',
    description:
      'The central above-ground sand-based thermal storage concept investigates the retention and controlled recovery of thermal energy. Thermal storage is distinct from electrical battery storage.'
  },

  {
    id: 'BT_PUBLIC_THERMAL_PROTECTION',
    label: 'Immune System',
    description:
      'Independent thermal barriers and protective controls investigate resilience against internally stored heat and extreme external environmental temperatures.'
  },

  {
    id: 'BT_PUBLIC_RESPIRATORY',
    label: 'Respiratory System — Lungs',
    description:
      'Independent atmospheric inhalation and canopy exhalation pathways investigate atmospheric moisture recovery and controlled noninjurious bird deterrence.'
  },

  {
    id: 'BT_PUBLIC_WATER',
    label: 'Water Systems — Kidneys',
    description:
      'Atmospheric condensation, filtration, water treatment and protected distribution investigate environmental and public water services. Drinking water requires appropriate treatment and testing.'
  },

  {
    id: 'BT_PUBLIC_MIST',
    label: 'Circulation — Water & Mist',
    description:
      'Independent water distribution and controlled mist systems investigate outdoor environmental comfort under suitable climatic conditions.'
  },

  {
    id: 'BT_PUBLIC_STRUCTURE',
    label: 'Structural Framework — Spine',
    description:
      'The independent structural framework supports the proposed canopy, architectural enclosure and integrated environmental systems.'
  },

  {
    id: 'BT_PUBLIC_ELECTRICAL',
    label: 'Nervous System',
    description:
      'Electrical distribution, environmental monitoring and protective controls investigate coordination between the proposed architectural systems.'
  },

  {
    id: 'BT_PUBLIC_CHARGING',
    label: 'Intelligent Charging Lockers',
    description:
      'Integrated personal-device charging and temporary storage investigate accessible community services. The digital exhibition does not collect biometric credentials or operate physical lockers.'
  },

  {
    id: 'BT_PUBLIC_UNDERGROUND',
    label: 'Underground Infrastructure — Roots',
    description:
      'Foundations, mechanical utilities and selected service connections investigate the integration of below-ground infrastructure.'
  },

  {
    id: 'BT_PUBLIC_MAINTENANCE',
    label: 'Maintenance Infrastructure',
    description:
      'Dedicated service access investigates appropriate inspection, equipment maintenance and independent protective procedures.'
  },

  {
    id: 'BT_PUBLIC_LIGHTING',
    label: 'Architectural Illumination',
    description:
      'Integrated architectural illumination explores BioTree as a recognizable and welcoming nighttime landmark.'
  },

  {
    id: 'BT_PUBLIC_SEATING',
    label: 'Public Seating & Comfort',
    description:
      'Human-centered seating, shade and shared gathering spaces investigate a more welcoming relationship between infrastructure and public life.'
  }

];

// ============================================================
// 03 — BIOLOGICAL ANATOMY CONNECTION
// ============================================================

const ANATOMY_MAP = {

  leaves: 'BT_PUBLIC_SOLAR',

  heart: 'BT_PUBLIC_THERMAL_TANK',

  lungs: 'BT_PUBLIC_RESPIRATORY',

  veins: 'BT_PUBLIC_MIST',

  kidneys: 'BT_PUBLIC_WATER',

  spine: 'BT_PUBLIC_STRUCTURE',

  nervous: 'BT_PUBLIC_ELECTRICAL',

  immune: 'BT_PUBLIC_THERMAL_PROTECTION',

  roots: 'BT_PUBLIC_UNDERGROUND',

  skin: 'BT_PUBLIC_EXTERIOR'

};

// ============================================================
// 04 — ENVIRONMENT PRESETS
//
// Visualization settings only.
// Not physical lighting or energy simulations.
// ============================================================

const ENVIRONMENTS = {

  day: {

    background: '#b9ccd8',

    ambient: 2.0,

    key: 3.0,

    fill: 1.0,

    warm: 0.0,

    exposure: 1.0

  },

  blue: {

    background: '#18283f',

    ambient: 0.75,

    key: 0.8,

    fill: 1.8,

    warm: 1.4,

    exposure: 1.0

  },

  night: {

    background: '#050814',

    ambient: 0.30,

    key: 0.25,

    fill: 0.65,

    warm: 1.8,

    exposure: 0.9

  }

};

// ============================================================
// 05 — HTML INTERFACE REFERENCES
// ============================================================

const $ = id => document.getElementById(id);

const UI = {

  shell: $('bt3d-shell'),

  stage: $('bt3d-stage'),

  host: $('bt3d-canvas'),

  cover: $('bt3d-cover'),

  launch: $('bt3d-launch'),

  loadMessage: $('bt3d-load-message'),

  status: $('bt3d-status'),

  systems: $('bt3d-systems'),

  title: $('bt3d-title'),

  description: $('bt3d-description'),

  reset: $('bt3d-reset'),

  rotate: $('bt3d-rotate'),

  fullscreen: $('bt3d-fullscreen'),

  anatomy: $('bt-organ-controls'),

  anatomyReset: $('bt-reset-anatomy'),

  lighting: [

    ...document.querySelectorAll(
      '#studio [data-bt-light]'
    )

  ]

};

// ============================================================
// 06 — STUDIO STATE
// ============================================================

let initializing = false;

let initialized = false;

let activeStudio = null;

// ============================================================
// 07 — UTILITY FUNCTIONS
// ============================================================

function setStatus(message) {

  if (UI.status) {

    UI.status.textContent = message;

  }

}

function setLoadingMessage(message) {

  if (UI.loadMessage) {

    UI.loadMessage.textContent = message;

  }

}

function setControlsEnabled(enabled) {

  UI.lighting.forEach(button => {

    button.disabled = !enabled;

  });

  if (UI.reset) {

    UI.reset.disabled = !enabled;

  }

  if (UI.rotate) {

    UI.rotate.disabled = !enabled;

  }

  if (UI.fullscreen) {

    UI.fullscreen.disabled =

      !enabled ||

      !UI.stage?.requestFullscreen ||

      !document.fullscreenEnabled;

  }

  UI.systems?.querySelectorAll('button')
    .forEach(button => {

      button.disabled = !enabled;

    });

}

function validateInterface() {

  const required = [

    'shell',

    'stage',

    'host',

    'cover',

    'launch',

    'loadMessage',

    'status',

    'systems',

    'title',

    'description',

    'reset',

    'rotate',

    'fullscreen'

  ];

  const missing = required.filter(

    key => !UI[key]

  );

  if (missing.length) {

    console.error(

      `${STUDIO_NAME}: Missing HTML elements`,

      missing

    );

    return false;

  }

  return true;

}

// ============================================================
// 08 — MODEL RESOURCE CLEANUP
//
// Prevents abandoned geometries, textures and
// materials from accumulating after failed loads.
// ============================================================

function disposeModel(model) {

  if (!model) return;

  const disposed = new Set();

  model.traverse(object => {

    if (object.geometry) {

      if (!disposed.has(object.geometry)) {

        object.geometry.dispose();

        disposed.add(object.geometry);

      }

    }

    if (!object.material) return;

    const materials = Array.isArray(object.material)

      ? object.material

      : [object.material];

    materials.forEach(material => {

      if (!material || disposed.has(material)) {

        return;

      }

      Object.values(material).forEach(value => {

        if (

          value?.isTexture &&

          !disposed.has(value)

        ) {

          value.dispose();

          disposed.add(value);

        }

      });

      material.dispose();

      disposed.add(material);

    });

    if (

      object.skeleton &&

      !disposed.has(object.skeleton)

    ) {

      object.skeleton.dispose();

      disposed.add(object.skeleton);

    }

  });

}

// ============================================================
// 09 — PUBLIC MODEL RELEASE SWITCH
//
// The 3D engine and GLB are not downloaded
// until the visitor launches the Studio.
// ============================================================

function prepareStudio() {

  if (!validateInterface()) return;

  const ready =

    UI.launch.dataset.modelReady === 'true';

  UI.launch.hidden = !ready;

  UI.launch.disabled = false;

  setControlsEnabled(false);

  if (!ready) {

    setStatus(

      'Public 3D model pending release.'

    );

    console.info(

      `${STUDIO_NAME} V${STUDIO_VERSION}: Standby mode.`

    );

    return;

  }

  setLoadingMessage(

    'Launch the interactive public model to explore BioTree.'

  );

  setStatus(

    'Public model available for interactive exploration.'

  );

  UI.launch.addEventListener(

    'click',

    initializeStudio

  );

}

// ============================================================
// 10 — MAIN STUDIO INITIALIZATION
// ============================================================

async function initializeStudio() {

  if (initializing || initialized) return;

  initializing = true;

  UI.launch.disabled = true;

  setControlsEnabled(false);

  const eventController = new AbortController();

  const cleanupCallbacks = [];

  let renderer = null;

  let controls = null;

  let model = null;

  let scene = null;

  let environmentTarget = null;

  let contextLost = false;

  let animationActive = false;

  function listen(target, name, handler, options = {}) {

    if (!target) return;

    target.addEventListener(

      name,

      handler,

      {

        ...options,

        signal: eventController.signal

      }

    );

  }

  function cleanup() {

    eventController.abort();

    cleanupCallbacks.forEach(callback => {

      try {

        callback();

      } catch (error) {

        console.warn(STUDIO_NAME, error);

      }

    });

    if (renderer) {

      renderer.setAnimationLoop(null);

    }

    controls?.dispose();

    if (model) {

      scene?.remove(model);

      disposeModel(model);

    }

    environmentTarget?.dispose();

    if (renderer) {

      renderer.dispose();

      renderer.domElement.remove();

    }

    activeStudio = null;

    initialized = false;

    setControlsEnabled(false);

  }

  try {

    // ========================================================
    // 11 — LOAD THREE.JS DEPENDENCIES
    // ========================================================

    setLoadingMessage(

      'Preparing the BioTree rendering engine...'

    );

    const [

      THREE,

      { GLTFLoader },

      { OrbitControls },

      { RoomEnvironment }

    ] = await Promise.all([

      import('three'),

      import('three/addons/loaders/GLTFLoader.js'),

      import('three/addons/controls/OrbitControls.js'),

      import('three/addons/environments/RoomEnvironment.js')

    ]);

    // ========================================================
    // 12 — SCENE
    // ========================================================

    scene = new THREE.Scene();

    scene.background = new THREE.Color(

      ENVIRONMENTS.day.background

    );

    // ========================================================
    // 13 — CAMERA
    // ========================================================

    const camera = new THREE.PerspectiveCamera(

      42,

      1,

      0.01,

      10000

    );

    camera.position.set(10, 7, 10);

    // ========================================================
    // 14 — WEBGL RENDERER
    // ========================================================

    renderer = new THREE.WebGLRenderer({

      antialias: true,

      alpha: false,

      powerPreference: 'default'

    });

    renderer.setPixelRatio(

      Math.min(

        window.devicePixelRatio || 1,

        MAX_PIXEL_RATIO

      )

    );

    renderer.outputColorSpace =

      THREE.SRGBColorSpace;

    renderer.toneMapping =

      THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.0;

    renderer.domElement.setAttribute(

      'aria-label',

      'Interactive three-dimensional BioTree model'

    );

    UI.host.appendChild(renderer.domElement);

    // ========================================================
    // 15 — MATERIAL REFLECTION ENVIRONMENT
    //
    // Provides general reflections for bronze,
    // metallic finishes and photovoltaic surfaces.
    // ========================================================

    const pmremGenerator =

      new THREE.PMREMGenerator(renderer);

    const roomEnvironment =

      new RoomEnvironment();

    try {

      environmentTarget =

        pmremGenerator.fromScene(

          roomEnvironment,

          0.04

        );

      scene.environment =

        environmentTarget.texture;

      scene.environmentIntensity = 0.65;

    } finally {

      roomEnvironment.dispose();

      pmremGenerator.dispose();

    }

    // ========================================================
    // 16 — ORBIT CONTROLS
    // ========================================================

    controls = new OrbitControls(

      camera,

      renderer.domElement

    );

    controls.enableDamping = false;

    controls.enableZoom = true;

    controls.enablePan = true;

    controls.enableRotate = true;

    controls.autoRotate = false;

    controls.autoRotateSpeed = 0.65;

    controls.minPolarAngle = 0.02;

    controls.maxPolarAngle = Math.PI - 0.02;

    // ========================================================
    // 17 — RENDER ON DEMAND
    //
    // No continuous animation loop unless
    // automatic rotation is enabled.
    // ========================================================

    function render() {

      if (contextLost) return;

      renderer.render(scene, camera);

    }

    controls.addEventListener(

      'change',

      render

    );

    // ========================================================
    // 18 — ARCHITECTURAL LIGHTING
    // ========================================================

    const ambient = new THREE.HemisphereLight(

      0xdceeff,

      0x48515b,

      2.0

    );

    scene.add(ambient);

    const key = new THREE.DirectionalLight(

      0xfff3df,

      3.0

    );

    key.position.set(8, 12, 7);

    scene.add(key);

    const fill = new THREE.DirectionalLight(

      0x91b7ff,

      1.0

    );

    fill.position.set(-8, 6, -5);

    scene.add(fill);

    const warm = new THREE.DirectionalLight(

      0xffbf78,

      0.0

    );

    warm.position.set(0, 2, 6);

    scene.add(warm);

    // ========================================================
    // 19 — ENVIRONMENT CONTROL
    // ========================================================

    let currentEnvironment = 'day';

    function setEnvironment(name) {

      const preset = ENVIRONMENTS[name];

      if (!preset) return;

      currentEnvironment = name;

      scene.background.set(

        preset.background

      );

      ambient.intensity = preset.ambient;

      key.intensity = preset.key;

      fill.intensity = preset.fill;

      warm.intensity = preset.warm;

      renderer.toneMappingExposure =

        preset.exposure;

      scene.environmentIntensity =

        name === 'night'

          ? 0.15

          : name === 'blue'

            ? 0.35

            : 0.65;

      UI.lighting.forEach(button => {

        button.setAttribute(

          'aria-pressed',

          String(

            button.dataset.btLight === name

          )

        );

      });

      render();

    }

    // ========================================================
    // 20 — LOAD PUBLIC BIOTREE MODEL
    // ========================================================

    const loader = new GLTFLoader();

    setLoadingMessage(

      'Loading the public BioTree model...'

    );

    const gltf = await loader.loadAsync(

      MODEL_URL,

      event => {

        if (event.total > 0) {

          const percent = Math.min(

            100,

            Math.round(

              event.loaded / event.total * 100

            )

          );

          setLoadingMessage(

            `Loading BioTree... ${percent}%`

          );

        } else {

          const megabytes = (

            event.loaded / 1048576

          ).toFixed(1);

          setLoadingMessage(

            `Loading BioTree... ${megabytes} MB`

          );

        }

      }

    );

    model = gltf.scene;

    if (!model) {

      throw new Error(

        'The public GLB does not contain a scene.'

      );

    }

    scene.add(model);

    model.updateMatrixWorld(true);

    // ========================================================
    // 21 — RECORD ORIGINAL MODEL VISIBILITY
    //
    // All original visibility states are preserved
    // and restored when Complete BioTree is selected.
    // ========================================================

    const meshes = [];

    const originalVisibility = new Map();

    model.traverse(object => {

      originalVisibility.set(

        object,

        object.visible

      );

      if (object.isMesh) {

        meshes.push(object);

      }

    });

    if (!meshes.length) {

      throw new Error(

        'The public model contains no mesh geometry.'

      );

    }

    // ========================================================
    // 22 — DISCOVER PUBLIC SYSTEM GROUPS
    // ========================================================

    const availableSystems = [];

    const missingSystems = [];

    PUBLIC_SYSTEMS.forEach(system => {

      const object =

        model.getObjectByName(system.id);

      let hasGeometry = false;

      if (object) {

        object.traverse(child => {

          if (child.isMesh) {

            hasGeometry = true;

          }

        });

      }

      if (object && hasGeometry) {

        availableSystems.push({

          ...system,

          object

        });

      } else {

        missingSystems.push(system.id);

      }

    });

    // ========================================================
    // 23 — MODEL HIERARCHY UTILITIES
    // ========================================================

    function belongsTo(object, group) {

      let current = object;

      while (current) {

        if (current === group) return true;

        current = current.parent;

      }

      return false;

    }

    function isEffectivelyVisible(object) {

      let current = object;

      while (current) {

        if (!current.visible) return false;

        if (current === model) break;

        current = current.parent;

      }

      return true;

    }

    function restoreOriginalVisibility() {

      originalVisibility.forEach(

        (visible, object) => {

          object.visible = visible;

        }

      );

    }

    function revealAncestors(object) {

      let current = object;

      while (current) {

        current.visible = true;

        if (current === model) break;

        current = current.parent;

      }

    }

    // ========================================================
    // 24 — VISIBLE GEOMETRY BOUNDING BOX
    //
    // Camera framing considers visible geometry,
    // rather than unrelated hidden model layers.
    // ========================================================

    function getVisibleBounds() {

      const bounds = new THREE.Box3();

      const meshBounds = new THREE.Box3();

      model.updateMatrixWorld(true);

      meshes.forEach(mesh => {

        if (!isEffectivelyVisible(mesh)) return;

        const geometry = mesh.geometry;

        if (!geometry) return;

        if (!geometry.boundingBox) {

          geometry.computeBoundingBox();

        }

        if (!geometry.boundingBox) return;

        if (mesh.isInstancedMesh) {

          if (!mesh.boundingBox) {

            mesh.computeBoundingBox();

          }

          if (mesh.boundingBox) {

            meshBounds.copy(mesh.boundingBox);

          } else {

            return;

          }

        } else {

          meshBounds.copy(geometry.boundingBox);

        }

        meshBounds.applyMatrix4(

          mesh.matrixWorld

        );

        bounds.union(meshBounds);

      });

      return bounds;

    }

    // ========================================================
    // 25 — RESPONSIVE VIEWPORT
    // ========================================================

    function resize() {

      if (contextLost) return;

      const width = Math.max(

        UI.stage.clientWidth,

        1

      );

      const height = Math.max(

        UI.stage.clientHeight,

        1

      );

      camera.aspect = width / height;

      camera.updateProjectionMatrix();

      renderer.setSize(

        width,

        height,

        false

      );

      render();

    }

    // ========================================================
    // 26 — AUTOMATIC CAMERA FRAMING
    // ========================================================

    function frameVisibleModel() {

      const bounds = getVisibleBounds();

      if (bounds.isEmpty()) {

        return false;

      }

      const sphere = bounds.getBoundingSphere(

        new THREE.Sphere()

      );

      const radius = Math.max(

        sphere.radius,

        0.1

      );

      const verticalFov =

        THREE.MathUtils.degToRad(camera.fov);

      const horizontalFov =

        2 * Math.atan(

          Math.tan(verticalFov / 2) *

          camera.aspect

        );

      const limitingFov = Math.min(

        verticalFov,

        horizontalFov

      );

      const distance =

        radius /

        Math.sin(limitingFov / 2) *

        1.18;

      const direction = new THREE.Vector3(

        1.0,

        0.46,

        1.15

      ).normalize();

      controls.target.copy(

        sphere.center

      );

      camera.position

        .copy(sphere.center)

        .addScaledVector(

          direction,

          distance

        );

      camera.near = Math.max(

        radius / 10000,

        0.001

      );

      camera.far = Math.max(

        distance * 100,

        radius * 20

      );

      controls.minDistance =

        radius * 0.08;

      controls.maxDistance =

        distance * 12;

      camera.updateProjectionMatrix();

      controls.update();

      render();

      return true;

    }

    resize();

    if (!frameVisibleModel()) {

      throw new Error(

        'The public model contains no visible geometry.'

      );

    }

    // ========================================================
    // 27 — AUTOMATIC ROTATION
    // ========================================================

    const clock = new THREE.Clock();

    function stopRotation() {

      animationActive = false;

      controls.autoRotate = false;

      renderer.setAnimationLoop(null);

      UI.rotate.setAttribute(

        'aria-pressed',

        'false'

      );

      UI.rotate.textContent = 'Auto Rotate';

    }

    function startRotation() {

      if (contextLost) return;

      animationActive = true;

      controls.autoRotate = true;

      clock.start();

      UI.rotate.setAttribute(

        'aria-pressed',

        'true'

      );

      UI.rotate.textContent = 'Stop Rotation';

      renderer.setAnimationLoop(() => {

        if (!animationActive || contextLost) {

          return;

        }

        const delta = Math.min(

          clock.getDelta(),

          0.05

        );

        controls.update(delta);

        render();

      });

    }

    controls.addEventListener(

      'start',

      stopRotation

    );

    // ========================================================
    // 28 — INDIVIDUAL SYSTEM ISOLATION
    //
    // Selecting a system reveals its public meshes.
    // Unrelated geometry is hidden.
    //
    // Complete BioTree restores the original
    // Blender-exported visibility state.
    // ========================================================

    let selectedSystem = null;

    function selectSystem(system = null) {

      stopRotation();

      restoreOriginalVisibility();

      if (system) {

        meshes.forEach(mesh => {

          mesh.visible = false;

        });

        meshes.forEach(mesh => {

          if (

            belongsTo(mesh, system.object)

          ) {

            revealAncestors(mesh);

          }

        });

      }

      if (!frameVisibleModel()) {

        restoreOriginalVisibility();

        frameVisibleModel();

        selectedSystem = null;

        UI.title.textContent = 'Complete BioTree';

        UI.description.textContent =

          'The selected system contains no visible geometry. The complete public model has been restored.';

        setStatus(

          'Selected system unavailable.'

        );

      } else {

        selectedSystem = system;

        UI.title.textContent = system

          ? system.label

          : 'Complete BioTree';

        UI.description.textContent = system

          ? system.description

          : 'Explore the complete public architectural model and its proposed environmental systems.';

        setStatus(

          system

            ? `Exploring: ${system.label}`

            : `Public model loaded. ${availableSystems.length} individual systems available.`

        );

      }

      UI.systems.querySelectorAll('button')

        .forEach(button => {

          button.setAttribute(

            'aria-pressed',

            String(

              button.dataset.system ===

              (selectedSystem

                ? selectedSystem.id

                : 'all')

            )

          );

        });

      render();

    }

    // ========================================================
    // 29 — BUILD STUDIO SYSTEM BUTTONS
    // ========================================================

    UI.systems.replaceChildren();

    function createSystemButton(system = null) {

      const button =

        document.createElement('button');

      button.type = 'button';

      button.className = 'bt3d-button';

      button.dataset.system = system

        ? system.id

        : 'all';

      button.textContent = system

        ? system.label

        : 'Complete BioTree';

      button.setAttribute(

        'aria-pressed',

        String(!system)

      );

      listen(

        button,

        'click',

        () => selectSystem(system)

      );

      UI.systems.appendChild(button);

    }

    createSystemButton();

    availableSystems.forEach(

      createSystemButton

    );

    // ========================================================
    // 30 — CONNECT HTML BIOLOGICAL ANATOMY
    // ========================================================

    listen(

      UI.anatomy,

      'click',

      event => {

        const button = event.target.closest(

          '[data-organ]'

        );

        if (!button) return;

        const groupId =

          ANATOMY_MAP[button.dataset.organ];

        const system = availableSystems.find(

          item => item.id === groupId

        );

        if (system) {

          selectSystem(system);

        } else if (groupId) {

          setStatus(

            'The selected anatomy is not included in this public model version.'

          );

        }

      }

    );

    listen(

      UI.anatomyReset,

      'click',

      () => selectSystem()

    );

    // ========================================================
    // 31 — LIGHTING BUTTONS
    // ========================================================

    UI.lighting.forEach(button => {

      listen(

        button,

        'click',

        () => setEnvironment(

          button.dataset.btLight

        )

      );

    });

    // ========================================================
    // 32 — CAMERA BUTTONS
    // ========================================================

    listen(

      UI.reset,

      'click',

      () => {

        stopRotation();

        frameVisibleModel();

      }

    );

    listen(

      UI.rotate,

      'click',

      () => {

        if (animationActive) {

          stopRotation();

        } else {

          startRotation();

        }

      }

    );

    // ========================================================
    // 33 — FULLSCREEN EXPLORATION
    // ========================================================

    listen(

      UI.fullscreen,

      'click',

      async () => {

        try {

          if (

            document.fullscreenElement === UI.stage

          ) {

            await document.exitFullscreen();

          } else {

            await UI.stage.requestFullscreen();

          }

        } catch (error) {

          console.warn(

            `${STUDIO_NAME}: Fullscreen unavailable`,

            error

          );

          setStatus(

            'Fullscreen is unavailable on this device.'

          );

        }

      }

    );

    listen(

      document,

      'fullscreenchange',

      () => {

        const active =

          document.fullscreenElement === UI.stage;

        UI.fullscreen.textContent = active

          ? 'Exit Fullscreen'

          : 'Fullscreen';

        UI.fullscreen.setAttribute(

          'aria-pressed',

          String(active)

        );

        resize();

        frameVisibleModel();

      }

    );

    // ========================================================
    // 34 — RESPONSIVE MONITORING
    // ========================================================

    if ('ResizeObserver' in window) {

      const resizeObserver =

        new ResizeObserver(resize);

      resizeObserver.observe(UI.stage);

      cleanupCallbacks.push(

        () => resizeObserver.disconnect()

      );

    } else {

      listen(

        window,

        'resize',

        resize

      );

    }

    // ========================================================
    // 35 — PAUSE ANIMATION WHEN OFFSCREEN
    // ========================================================

    if ('IntersectionObserver' in window) {

      const visibilityObserver =

        new IntersectionObserver(entries => {

          if (!entries[0]?.isIntersecting) {

            stopRotation();

          }

        });

      visibilityObserver.observe(UI.stage);

      cleanupCallbacks.push(

        () => visibilityObserver.disconnect()

      );

    }

    listen(

      document,

      'visibilitychange',

      () => {

        if (document.hidden) {

          stopRotation();

        }

      }

    );

    // ========================================================
    // 36 — WEBGL CONTEXT LOSS HANDLING
    // ========================================================

    listen(

      renderer.domElement,

      'webglcontextlost',

      event => {

        event.preventDefault();

        contextLost = true;

        stopRotation();

        setControlsEnabled(false);

        UI.cover.hidden = false;

        UI.launch.hidden = false;

        UI.launch.disabled = true;

        setLoadingMessage(

          'The graphics connection was interrupted. Reload this page to restart the 3D exhibition.'

        );

        setStatus(

          'Graphics rendering interrupted.'

        );

      }

    );

    listen(

      renderer.domElement,

      'webglcontextrestored',

      () => {

        contextLost = false;

        UI.cover.hidden = true;

        setControlsEnabled(true);

        resize();

        setEnvironment(currentEnvironment);

        setStatus(

          'BioTree graphics connection restored.'

        );

      }

    );

    // ========================================================
    // 37 — STUDIO READY
    // ========================================================

    selectSystem();

    setEnvironment('day');

    setControlsEnabled(true);

    UI.cover.hidden = true;

    initialized = true;

    activeStudio = {

      dispose: cleanup

    };

    setStatus(

      `Public model loaded. ${availableSystems.length} individual systems available.`

    );

    console.group(

      `${STUDIO_NAME} V${STUDIO_VERSION}`

    );

    console.info(

      'Studio initialized successfully.'

    );

    console.info(

      'Public model:',

      MODEL_URL

    );

    console.info(

      'Mesh count:',

      meshes.length

    );

    console.info(

      'Available systems:',

      availableSystems.map(system => system.id)

    );

    console.info(

      'Systems not included:',

      missingSystems

    );

    console.groupEnd();

  } catch (error) {

    // ========================================================
    // 38 — INITIALIZATION FAILURE
    // ========================================================

    console.error(

      `${STUDIO_NAME}: Initialization failed.`,

      error

    );

    cleanup();

    UI.cover.hidden = false;

    UI.launch.hidden = false;

    UI.launch.disabled = false;

    UI.launch.textContent = 'Retry 3D Viewer';

    setLoadingMessage(

      'The interactive model could not be loaded. Please check the connection, public model file or graphics support and try again.'

    );

    setStatus(

      'Interactive model unavailable. The architectural gallery remains accessible.'

    );

  } finally {

    initializing = false;

  }

}

// ============================================================
// 39 — PAGE LIFECYCLE
// ============================================================

window.addEventListener(

  'pagehide',

  event => {

    // Preserve the viewer if the page enters
    // the browser's back-forward cache.

    if (!event.persisted) {

      activeStudio?.dispose();

    }

  }

);

// ============================================================
// 40 — START STUDIO IN STANDBY MODE
// ============================================================

if (document.readyState === 'loading') {

  document.addEventListener(

    'DOMContentLoaded',

    prepareStudio,

    { once: true }

  );

} else {

  prepareStudio();

}

// ============================================================
// END — HALOCYBERLIFE™ BIOTREE STUDIO V1.0
//
// Original Concept & Development: Luis Amaya
//
// Architecture Inspired by Life.
//
// Explore.
// Interact.
// Discover.
// Imagine.
//
// Don't Just Read About Innovation.
// Experience It.
//
// © 2026 HaloCyberLife. All rights reserved.
// ============================================================
