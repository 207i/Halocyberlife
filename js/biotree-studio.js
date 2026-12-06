/* =========================================================
   HALOCYBERLIFE™ — BIOTREE STUDIO V1.0
   Original Concept & Development: Luis Amaya
   Public Conceptual Exhibition
   Copyright 2026 HaloCyberLife
   ========================================================= */

(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const launch = $("bt3d-launch");
  const stage = $("bt3d-stage");
  const canvas = $("bt3d-canvas");
  const cover = $("bt3d-cover");
  const message = $("bt3d-load-message");
  const status = $("bt3d-status");
  const systems = $("bt3d-systems");
  const title = $("bt3d-title");
  const description = $("bt3d-description");

  if (!launch || !stage || !canvas || !systems) return;

  const MODEL_URL ="/assets/biotree/biotree-public.glb?v=20261205-cutaway"; 
   
  let THREE;
  let scene, camera, renderer, controls;
  let model, mixer, clock;
  let ambient, sunlight, fillLight;
  let ground;
  let resizeObserver;
  let animationFrame;

  let loading = false;
  let initialized = false;
  let playing = false;
  let inView = true;

  const actions = [];
  const materials = new Set();
  const groups = new Map();
  const terrainMaterials = new Map();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const setStatus = text => {
    if (status) status.textContent = text;
  };

  const setMessage = text => {
    if (message) message.textContent = text;
  };

  // PUBLIC RELEASE CONTROL

  if (launch.dataset.modelReady !== "true") {
    launch.hidden = true;
    setStatus("Public 3D model pending release.");
    return;
  }

  launch.hidden = false;
  launch.disabled = false;

  setMessage(
    "Explore the BioTree architecture in an interactive 3D environment."
  );

  setStatus("Ready to launch the interactive exhibition.");

  // LAZY LOADING

  launch.addEventListener("click", async () => {

    if (loading || initialized) return;

    loading = true;
    launch.disabled = true;
    setMessage("Initializing BioTree Studio…");

    try {

      THREE = await import("three");

      const { OrbitControls } = await import(
        "three/addons/controls/OrbitControls.js"
      );

      const { GLTFLoader } = await import(
        "three/addons/loaders/GLTFLoader.js"
      );

      initializeScene(OrbitControls);

      const loader = new GLTFLoader();

      const gltf = await new Promise((resolve, reject) => {

        loader.load(
          MODEL_URL,
          resolve,
          event => {

            if (event.total > 0) {

              const percentage = Math.round(
                event.loaded / event.total * 100
              );

              setMessage(
                `Loading BioTree… ${percentage}%`
              );

            } else {

              setMessage(
                "Loading BioTree architectural model…"
              );

            }

          },
          reject
        );

      });

      model = gltf.scene;
      scene.add(model);

      prepareModel();

      mixer = new THREE.AnimationMixer(model);

      for (const clip of gltf.animations) {

        const action = mixer.clipAction(clip);
        action.play();
        action.paused = reducedMotion;
        actions.push(action);
      }

      playing = !reducedMotion;

      mixer.update(0);
      
      frameModel();
      buildSystemControls();
      buildTerrainControls();
      buildAnimationControls();
      buildEnvironmentalControls();
      connectExistingControls();

      setLighting("day");

      initialized = true;
      loading = false;

      if (cover) cover.hidden = true;

      setStatus(
        `BioTree loaded · ${actions.length} canopy animations · Conceptual exhibition`
      );

      animate();

    } catch (error) {

      console.error("BioTree Studio:", error);

      cleanup();

      loading = false;
      launch.disabled = false;
      launch.textContent = "Retry Interactive 3D";

      setMessage(
        "The 3D model could not be loaded. Check your connection or try again."
      );

      setStatus("Unable to initialize the 3D exhibition.");

    }

  });

  // THREE.JS SCENE

  function initializeScene(OrbitControls) {

    scene = new THREE.Scene();

    scene.background = new THREE.Color("#a8c5d5");

    camera = new THREE.PerspectiveCamera(
      42, 1, 0.05, 1000
    );

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.15;

    canvas.replaceChildren(renderer.domElement);

    controls = new OrbitControls(
      camera, renderer.domElement
    );

    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;

    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.7;

    controls.minDistance = 1;
    controls.maxDistance = 150;

    controls.maxPolarAngle = Math.PI * 0.95;

    ambient = new THREE.HemisphereLight(
      0xe4f2ff, 0x635345, 2.4
    );

    sunlight = new THREE.DirectionalLight(
      0xffeed5, 3.0
    );

    sunlight.position.set(12, 20, 10);

    fillLight = new THREE.DirectionalLight(
      0xb2d6ff, 0.8
    );

    fillLight.position.set(-12, 8, -10);

    scene.add(ambient, sunlight, fillLight);

        ground = new THREE.Mesh(
      new THREE.CircleGeometry(8.5, 96),
      new THREE.MeshStandardMaterial({
        color: 0x738b60,
        roughness: 1
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.4;
    scene.add(ground);

    buildScenicBackground();

    clock = new THREE.Clock();

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    resize();

  }

    // SCENIC LANDSCAPE BACKGROUND

  function buildScenicBackground() {

    const scenery = new THREE.Group();

    const foliage = [
      new THREE.MeshStandardMaterial({ color: 0x47633c }),
      new THREE.MeshStandardMaterial({ color: 0x65834c }),
      new THREE.MeshStandardMaterial({ color: 0x38583e })
    ];

    const bark = new THREE.MeshStandardMaterial({
      color: 0x66503a,
      roughness: 1
    });

    const crownGeometry =
      new THREE.IcosahedronGeometry(1, 2);

    const trunkGeometry =
      new THREE.CylinderGeometry(0.07, 0.12, 1.4, 8);

    for (let i = 0; i < 32; i++) {

      const angle = Math.PI * 2 * i / 32;
      const radius = 7.1 + Math.sin(i * 2.7) * 0.4;

      const plant = new THREE.Group();

      const trunk = new THREE.Mesh(
        trunkGeometry, bark
      );

      trunk.position.y = 0.7;
      plant.add(trunk);

      for (let j = 0; j < 3; j++) {

        const crown = new THREE.Mesh(
          crownGeometry,
          foliage[(i + j) % 3]
        );

        crown.scale.set(0.65, 0.85, 0.65);

        crown.position.set(
          Math.cos(j * 2.1) * 0.3,
          1.3 + j * 0.25,
          Math.sin(j * 2.1) * 0.3
        );

        plant.add(crown);

      }

      plant.position.set(
        Math.cos(angle) * radius,
        -0.4,
        Math.sin(angle) * radius
      );

      plant.scale.setScalar(
        0.45 + 0.3 * Math.abs(Math.sin(i * 3.7))
      );

      scenery.add(plant);

    }

    scene.add(scenery);

    ground.userData.scenery = scenery;

  }

  // ARCHITECTURAL CLASSIFICATION

  function classify(name) {

  const n = name.toLowerCase();
  const normalized = n.replace(/[^a-z0-9]/g, "");

  // EXACT UNDERGROUND STRUCTURE

  if (normalized.startsWith("bt104leftchamberwall"))
    return "leftwall";

  if (normalized.startsWith("bt104rightchamberwall"))
    return "rightwall";

  if (normalized.startsWith("bt104rearservicechamberwall"))
    return "rearwall";

  if (normalized.startsWith("bt104undergroundservicefloor"))
    return "undergroundfloor";

  // EXISTING ARCHITECTURAL SYSTEMS

  if (/terrain|landscape|grass/.test(n))
    return "landscape";

  if (/led|lighting|illumination/.test(n))
    return "lighting";

  if (/locker|charging|hydration|seat|bench|bt143_/.test(n))
    return "facilities";

  if (/bt105_|solar|photovoltaic|leaf/.test(n))
    return "canopy";

  if (/foundation|platform|plaza|paving|pathway/.test(n))
    return "platform";

  return "architecture";

}

  function prepareModel() {

    model.updateMatrixWorld(true);

    model.traverse(object => {

      if (!object.isMesh) return;

      const category = classify(object.name);
             // ALIGN WALKWAYS WITH SHORTENED LANDSCAPE

      if (/walkway|pathway|paving/i.test(object.name)) {

        object.scale.x *= 0.65;
        object.scale.z *= 0.65;

      }
       
      if (!groups.has(category)) {
        groups.set(category, []);
      }

      groups.get(category).push(object);

      const original = Array.isArray(object.material)
        ? object.material
        : [object.material];

      if (category === "landscape") {
        object.scale.x *= 0.65;
        object.scale.z *= 0.65;
        const replacements = original.map(material => {

          const copy = material.clone();

          if (copy.color) {

            terrainMaterials.set(
              copy, copy.color.clone()
            );

          }

          return copy;

        });

        object.material = Array.isArray(object.material)
          ? replacements
          : replacements[0];

      }

      const current = Array.isArray(object.material)
        ? object.material
        : [object.material];

      current.forEach(material => {

        if (material) materials.add(material);

      });

    });

  }

  // CAMERA FRAMING

 function frameModel() {

  model.updateMatrixWorld(true);

  const bounds = new THREE.Box3();

  model.traverse(object => {

    if (!object.isMesh) return;

    const name = object.name.toLowerCase();

    if (/terrain|landscape|grass/.test(name)) return;

    bounds.expandByObject(object);

  });

  if (bounds.isEmpty()) {
    bounds.setFromObject(model);
  }

  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());

  const vfov = THREE.MathUtils.degToRad(camera.fov);

  const hfov = 2 * Math.atan(
    Math.tan(vfov / 2) * camera.aspect
  );

  const distance = Math.max(
    size.x / (2 * Math.tan(hfov / 2)),
    size.y / (2 * Math.tan(vfov / 2))
  ) * 1.22 + size.z / 2;

  // Front-facing architectural cutaway.
  camera.position.set(
    center.x,
    center.y + size.y * 0.035,
    center.z + distance
  );

  camera.near = 0.05;
  camera.far = 500;
  camera.updateProjectionMatrix();

  controls.target.copy(center);
  controls.minDistance = 1;
  controls.maxDistance = distance * 4;
  controls.maxPolarAngle = Math.PI * 0.98;

  controls.update();
  controls.saveState();

  // Remove the artificial infinite ground plane.
  // Retain the actual BioTree landscape.
  ground.visible = false;

}

  // ENVIRONMENT LIGHTING
  let nightEnvironment;
let moonlight;
let rootLight;
let trunkLight;

function createNightEnvironment() {

  if (nightEnvironment) return;

  nightEnvironment = new THREE.Group();

  // STAR FIELD

  const starPositions = [];
  let seed = 2026;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  for (let i = 0; i < 1800; i++) {

    const theta = random() * Math.PI * 2;
    const y = 0.04 + random() * 0.96;
    const radius = 180;
    const horizontal = Math.sqrt(1 - y * y);

    starPositions.push(
      radius * horizontal * Math.cos(theta),
      radius * y,
      radius * horizontal * Math.sin(theta)
    );

  }

  const starGeometry = new THREE.BufferGeometry();

  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      starPositions, 3
    )
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xe5efff,
      size: 0.32,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
      toneMapped: false
    })
  );

  nightEnvironment.add(stars);

  // MOON AND SOFT HALO

  const moonCanvas = document.createElement("canvas");
  moonCanvas.width = 512;
  moonCanvas.height = 512;

  const ctx = moonCanvas.getContext("2d");

  const glow = ctx.createRadialGradient(
    256, 256, 65,
    256, 256, 256
  );

  glow.addColorStop(0, "rgba(215,230,255,0.65)");
  glow.addColorStop(0.45, "rgba(180,205,255,0.13)");
  glow.addColorStop(1, "rgba(150,185,255,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  const disk = ctx.createRadialGradient(
    235, 230, 8,
    256, 256, 108
  );

  disk.addColorStop(0, "#ffffff");
  disk.addColorStop(1, "#bacbdb");

  ctx.beginPath();
  ctx.arc(256, 256, 108, 0, Math.PI * 2);
  ctx.fillStyle = disk;
  ctx.fill();

  ctx.save();
  ctx.clip();

  for (let i = 0; i < 65; i++) {

    ctx.beginPath();

    ctx.arc(
      148 + random() * 216,
      148 + random() * 216,
      3 + random() * 17,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = "rgba(95,115,135,0.09)";
    ctx.fill();

  }

  ctx.restore();

  const moonTexture = new THREE.CanvasTexture(
    moonCanvas
  );

  moonTexture.colorSpace = THREE.SRGBColorSpace;

  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: moonTexture,
      transparent: true,
      depthWrite: false,
      toneMapped: false
    })
  );

  moon.position.set(42, 27, -115);
  moon.scale.set(23, 23, 1);

  nightEnvironment.add(moon);

  scene.add(nightEnvironment);

  // COOL MOONLIGHT

  moonlight = new THREE.DirectionalLight(
    0xb7d4ff, 1.5
  );

  moonlight.position.set(8, 12, -5);

  scene.add(moonlight);

  // WARM ARCHITECTURAL LIGHTING

  trunkLight = new THREE.PointLight(
    0xffc078, 35, 16, 2
  );

  trunkLight.position.set(0, 1, 3);

  scene.add(trunkLight);

  // UNDERGROUND EXHIBITION LIGHTING

  rootLight = new THREE.PointLight(
    0xc5e5ff, 45, 12, 2
  );

  rootLight.position.set(0, -1.4, 4);

  scene.add(rootLight);

  nightEnvironment.visible = false;
  moonlight.visible = false;
  trunkLight.visible = false;
  rootLight.visible = false;

}

function updateNightEnvironment(mode) {

  createNightEnvironment();

  const enabled = mode === "night";

  nightEnvironment.visible = enabled;
  moonlight.visible = enabled;
  trunkLight.visible = enabled;
  rootLight.visible = enabled;

  if (enabled) {

    scene.background.set("#071326");

    ambient.intensity = 1.15;
    sunlight.intensity = 0.35;
    fillLight.intensity = 0.65;

    renderer.toneMappingExposure = 1.1;

  }

}
   
  function setLighting(mode) {

    const settings = {

      day: {
        background: "#b9d5e3",
        sky: 0xe4f2ff,
        ambient: 2.4,
        sun: 0xffeed5,
        sunlight: 3.0,
        fill: 0.8,
        exposure: 1.15
      },

      blue: {
        background: "#233d65",
        sky: 0x91b9ff,
        ambient: 1.3,
        sun: 0xffba81,
        sunlight: 1.5,
        fill: 0.9,
        exposure: 1.05
      },

      night: {
        background: "#071120",
        sky: 0x7fa8f0,
        ambient: 0.6,
        sun: 0xffd6a0,
        sunlight: 0.45,
        fill: 0.45,
        exposure: 1.0
      }

    };

    const config = settings[mode] || settings.day;

    if (scene.background && scene.background.isTexture) {
     scene.background.dispose();
    }

    scene.background = new THREE.Color(config.background);

    ambient.color.set(config.sky);
    ambient.intensity = config.ambient;

    sunlight.color.set(config.sun);
    sunlight.intensity = config.sunlight;

    fillLight.intensity = config.fill;

    renderer.toneMappingExposure = config.exposure;
    updateNightEnvironment(mode);
         const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 2;
    skyCanvas.height = 512;

    const ctx = skyCanvas.getContext("2d");

    const gradient = ctx.createLinearGradient(
      0, 0, 0, 512
    );

    const colors = {
      day: ["#518dbb", "#b8d9ec", "#edf1df"],
      blue: ["#172b50", "#687da2", "#d6a999"],
      night: ["#020611", "#071326", "#182a40"]
    };

    const palette = colors[mode] || colors.day;

    gradient.addColorStop(0, palette[0]);
    gradient.addColorStop(0.55, palette[1]);
    gradient.addColorStop(1, palette[2]);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);

    if (scene.background.isTexture) {
      scene.background.dispose();
    }

    scene.background = new THREE.CanvasTexture(
      skyCanvas
    );

    scene.background.colorSpace =
      THREE.SRGBColorSpace;
     
    document.querySelectorAll(
      "#studio [data-bt-light]"
    ).forEach(button => {

      button.setAttribute(
        "aria-pressed",
        String(button.dataset.btLight === mode)
      );

    });

  }

     // LIVING ENVIRONMENTAL SYSTEMS

  const environmentalEffects = {};
  const environmentalButtons = {};

  let activeAirMode = null;
  let mistEnabled = false;

  function createEnvironmentalParticles(type, count) {

    const settings = {
      hot:  { color: 0xff8844, size: 0.25, opacity: 0.65 },
      cold: { color: 0x55baff, size: 0.25, opacity: 0.60 },
      mist: { color: 0xdbf6ff, size: 0.38, opacity: 0.30 }
    };

    const config = settings[type];

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array(count * 3), 3
      )
    );

    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 64;
    textureCanvas.height = 64;

    const ctx = textureCanvas.getContext("2d");

    const glow = ctx.createRadialGradient(
      32, 32, 0, 32, 32, 32
    );

    glow.addColorStop(0, "rgba(255,255,255,0.9)");
    glow.addColorStop(0.3, "rgba(255,255,255,0.45)");
    glow.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(textureCanvas);

    const material = new THREE.PointsMaterial({
      color: config.color,
      size: config.size,
      opacity: config.opacity,
      map: texture,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
      toneMapped: false
    });

    const effect = new THREE.Points(geometry, material);

    effect.visible = false;
    effect.frustumCulled = false;

    effect.userData.elapsed = 0;

    effect.userData.seeds = Array.from(
      { length: count },
      () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        spread: Math.random(),
        speed: 0.5 + Math.random() * 0.8
      })
    );

    scene.add(effect);

    return effect;

  }

  function updateEnvironmentalEffects(delta) {

    for (const [type, effect] of Object.entries(
      environmentalEffects
    )) {

      if (!effect.visible) continue;

      effect.userData.elapsed += delta;

      const time = effect.userData.elapsed;
      const position = effect.geometry.attributes.position;

      effect.userData.seeds.forEach((s, i) => {

        const progress =
          (s.phase + time * 0.20 * s.speed) % 1;

        let radius;
        let height;
        let angle = s.angle;

        if (type === "hot") {

          radius = 2.0 + progress * 2.7;
          height = 5.0 - progress * 4.2;

        } else if (type === "cold") {

          radius = 2.0 + progress * 3.4;
          height = 4.8 - progress * 3.8;
          angle += progress * 0.15;

        } else {

          radius = 1.8 + progress * 3.8 + s.spread * 0.5;
          height = 3.0 - progress * 2.3 + s.spread * 0.3;

        }

        position.setXYZ(
          i,
          Math.cos(angle) * radius,
          height,
          Math.sin(angle) * radius
        );

      });

      position.needsUpdate = true;

    }

  }

  function buildEnvironmentalControls() {

    const container = addControlSection(
      "Living Environmental Systems"
    );

    environmentalEffects.hot =
      createEnvironmentalParticles("hot", 600);

    environmentalEffects.cold =
      createEnvironmentalParticles("cold", 600);

    environmentalEffects.mist =
      createEnvironmentalParticles("mist", 1100);

    const modes = [

      ["hot", "Hot Air",
       "Illustrative warm airflow for winter comfort."],

      ["cold", "Cold Air",
       "Illustrative conditioned airflow for summer comfort."],

      ["mist", "Water Mist",
       "Illustrative independent water mist dispersal."]

    ];

    for (const [type, label, text] of modes) {

      const button = createButton(
        label,
        () => {

          if (type === "mist") {

            mistEnabled = !mistEnabled;

          } else {

            activeAirMode =
              activeAirMode === type ? null : type;

          }

          for (const key of ["hot", "cold", "mist"]) {

            const enabled = key === "mist"
              ? mistEnabled
              : activeAirMode === key;

            environmentalEffects[key].visible = enabled;

            environmentalButtons[key].setAttribute(
              "aria-pressed", String(enabled)
            );

          }

          updateEnvironmentalEffects(0);

          title.textContent = label;
          description.textContent = text;

          setStatus(
            label + (
              environmentalEffects[type].visible
                ? " visualization active"
                : " visualization disabled"
            )
          );

        },
        false
      );

      environmentalButtons[type] = button;
      container.append(button);

    }

  }

  // CONTROL HELPERS

  function createButton(label, callback, pressed) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "bt3d-button";
    button.textContent = label;

    if (typeof pressed === "boolean") {

      button.setAttribute(
        "aria-pressed", String(pressed)
      );

    }

    button.addEventListener("click", () => {

      callback(button);

    });

    return button;

  }

  function addControlSection(heading) {

    const sidebar = document.querySelector(
      "#studio .bt3d-sidebar"
    );

    const label = document.createElement("h4");
    label.textContent = heading;

    const container = document.createElement("div");
    container.className = "bt3d-buttons";

    sidebar.append(label, container);

    return container;

  }

  // INDEPENDENT ARCHITECTURAL LAYERS

  function buildSystemControls() {

    systems.replaceChildren();

    const layers = [

      ["architecture", "Organic Architecture",
       "The sculptural trunk and architectural structure."],

      ["canopy", "Solar Canopy",
       "Photovoltaic leaves and biomimetic canopy geometry."],

      ["facilities", "Public Facilities",
       "Conceptual seating, hydration and charging amenities."],

      ["lighting", "Architectural Lighting",
       "Integrated architectural illumination elements."],

      ["platform", "Public Plaza",
       "The platform and surrounding pedestrian surfaces."],

      ["landscape", "Landscape",
       "The environmental context around BioTree."],

      ["leftwall", "Left Underground Wall",
       "Toggle the left wall to reveal internal equipment."],

      ["rightwall", "Right Underground Wall",
       "Toggle the right wall to explore the service room."],

      ["rearwall", "Rear Underground Wall",
       "Reveal the underground equipment from behind."],

      ["undergroundfloor", "Underground Floor",
       "Toggle the service room floor for underside inspection."]
    ];

    const toggles = [];

    const complete = createButton(
      "Complete BioTree",
      () => {

        groups.forEach(objects => {

          objects.forEach(object => {
            object.visible = true;
          });

        });

        ground.visible = false;

        toggles.forEach(button => {

          button.setAttribute(
            "aria-pressed", "true"
          );

        });

        complete.setAttribute(
          "aria-pressed", "true"
        );

        title.textContent = "Integrated Architecture";

        description.textContent =
          "Explore BioTree as a complete architectural organism.";

      },
      true
    );

    systems.append(complete);

    for (const [key, label, text] of layers) {

      if (!groups.has(key)) continue;

      const button = createButton(
        label,
        element => {

          const visible =
            element.getAttribute("aria-pressed") !== "true";

          groups.get(key).forEach(object => {

            object.visible = visible;

          });

          if (key === "landscape") {
            ground.visible = false;
          }

          element.setAttribute(
            "aria-pressed", String(visible)
          );

          complete.setAttribute(
            "aria-pressed",
            String(toggles.every(button =>
              button.getAttribute("aria-pressed") === "true"
            ))
          );

          title.textContent = label;

          description.textContent = text;

        },
        true
      );

      toggles.push(button);
      systems.append(button);

    }

  }

  // LANDSCAPE ENVIRONMENTS

  function buildTerrainControls() {

    const container = addControlSection(
      "Terrain"
    );

    const presets = {

      Grass: "#738b60",
      Sand: "#cbb48c",
      Earth: "#80664f",
      Urban: "#858b92"

    };

    for (const [label, color] of Object.entries(presets)) {

      const button = createButton(
        label,
        element => {

          ground.material.color.set(color);

          terrainMaterials.forEach((original, material) => {

            if (label === "Grass") {

              material.color.copy(original);

            } else {

              material.color.set(color);

            }

          });

          container.querySelectorAll("button")
            .forEach(item => {

              item.setAttribute(
                "aria-pressed",
                String(item === element)
              );

            });

          setStatus(
            `${label} environment · Conceptual exhibition`
          );

        },
        label === "Grass"
      );

      container.append(button);

    }

  }

  // ANIMATED SOLAR CANOPY

  function buildAnimationControls() {

    const container = addControlSection(
      "Adaptive Canopy"
    );

    const play = createButton(
  playing ? "Pause Canopy Animation" : "Play Canopy Animation",
      button => {

        playing = !playing;

        actions.forEach(action => {

          action.paused = !playing;

        });

        button.textContent = playing
          ? "Pause Canopy Animation"
          : "Play Canopy Animation";

        button.setAttribute(
          "aria-pressed", String(playing)
        );

        setStatus(
          playing
            ? "Illustrative solar canopy movement"
            : "Canopy animation paused"
        );

      },
      playing
    );

    play.disabled = actions.length === 0;

    container.append(play);

    container.append(createButton(
      "Reset Canopy",
      () => {

        playing = false;

        actions.forEach(action => {

          action.reset();
          action.play();
          action.paused = true;

        });

        mixer.update(0);

        play.textContent = "Play Canopy Animation";

        play.setAttribute("aria-pressed", "false");

        setStatus("Canopy returned to its starting pose.");

      }
    ));

  }

  // EXISTING WEBSITE CONTROLS

  function connectExistingControls() {

    document.querySelectorAll(
      "#studio [data-bt-light]"
    ).forEach(button => {

      button.disabled = false;

      button.addEventListener("click", () => {

        setLighting(button.dataset.btLight);

      });

    });

    const reset = $("bt3d-reset");
    const rotate = $("bt3d-rotate");
    const fullscreen = $("bt3d-fullscreen");

    if (reset) {

      reset.disabled = false;

      reset.addEventListener("click", () => {

        controls.reset();

      });

    }

    if (rotate) {

      rotate.disabled = false;

      rotate.addEventListener("click", () => {

        controls.autoRotate = !controls.autoRotate;

        rotate.setAttribute(
          "aria-pressed",
          String(controls.autoRotate)
        );

      });

    }

    if (fullscreen && stage.requestFullscreen) {

      fullscreen.disabled = false;

      fullscreen.addEventListener("click", async () => {

        try {

          if (document.fullscreenElement) {

            await document.exitFullscreen();

          } else {

            await stage.requestFullscreen();

          }

        } catch (error) {

          setStatus(
            "Fullscreen is unavailable on this device."
          );

        }

      });

      document.addEventListener(
        "fullscreenchange",
        () => {

          const active =
            document.fullscreenElement === stage;

          fullscreen.setAttribute(
            "aria-pressed", String(active)
          );

          fullscreen.textContent = active
            ? "Exit Fullscreen"
            : "Fullscreen";

          resize();

        }
      );

    }

    if ("IntersectionObserver" in window) {

      const observer = new IntersectionObserver(
        entries => {

          inView = entries[0].isIntersecting;

        },
        { threshold: 0 }
      );

      observer.observe(stage);

    }

    if (reducedMotion) {
      controls.autoRotate = false;
    }

  }

  // RESPONSIVE VIEWPORT

  function resize() {

    if (!renderer || !camera) return;

    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);

  }

  // RENDER LOOP

    function animate() {

    animationFrame = requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (document.hidden || !inView) return;

    if (mixer && playing) mixer.update(delta);

    updateEnvironmentalEffects(delta);

    controls.update();

    renderer.render(scene, camera);

  }

  // ERROR RECOVERY

  function cleanup() {

    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }

    if (resizeObserver) {
      resizeObserver.disconnect();
    }

    if (controls) controls.dispose();

    if (scene) {

      const geometries = new Set();
      const usedMaterials = new Set();
      const textures = new Set();

      scene.traverse(object => {

        if (object.geometry)
          geometries.add(object.geometry);

        const list = Array.isArray(object.material)
          ? object.material
          : [object.material];

        list.forEach(material => {

          if (material) usedMaterials.add(material);

        });

      });

      usedMaterials.forEach(material => {

        Object.values(material).forEach(value => {

          if (value && value.isTexture)
            textures.add(value);

        });

        material.dispose();

      });

      geometries.forEach(geometry => geometry.dispose());
      textures.forEach(texture => texture.dispose());

    }

    if (renderer) renderer.dispose();

    actions.length = 0;
    groups.clear();
    materials.clear();
    terrainMaterials.clear();

    canvas.replaceChildren();

  }

})();
