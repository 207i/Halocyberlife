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

  const MODEL_URL = "/assets/biotree/biotree-public.glb";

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
        action.paused = true;
        actions.push(action);

      }

      mixer.update(0);

      frameModel();
      buildSystemControls();
      buildTerrainControls();
      buildAnimationControls();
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
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({
        color: 0x738b60,
        roughness: 1
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.4;
    scene.add(ground);

    clock = new THREE.Clock();

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    resize();

  }

  // ARCHITECTURAL CLASSIFICATION

  function classify(name) {

    const n = name.toLowerCase();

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

      if (!groups.has(category)) {
        groups.set(category, []);
      }

      groups.get(category).push(object);

      const original = Array.isArray(object.material)
        ? object.material
        : [object.material];

      if (category === "landscape") {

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

      if (
        object.isMesh &&
        classify(object.name) !== "landscape"
      ) {

        bounds.expandByObject(object);

      }

    });

    if (bounds.isEmpty()) {
      bounds.setFromObject(model);
    }

    const center = bounds.getCenter(
      new THREE.Vector3()
    );

    const size = bounds.getSize(
      new THREE.Vector3()
    );

    const verticalFov =
      THREE.MathUtils.degToRad(camera.fov);

    const horizontalFov = 2 * Math.atan(
      Math.tan(verticalFov / 2) * camera.aspect
    );

    const limitingFov = Math.min(
      verticalFov, horizontalFov
    );

    const radius = size.length() / 2;

    const distance =
      radius / Math.sin(limitingFov / 2) * 1.12;

    const direction = new THREE.Vector3(
      1, 0.42, 1
    ).normalize();

    camera.position.copy(center).addScaledVector(
      direction, distance
    );

    camera.near = Math.max(0.01, distance / 1000);
    camera.far = Math.max(500, distance * 12);

    camera.updateProjectionMatrix();

    controls.target.copy(center);
    controls.maxDistance = distance * 5;
    controls.update();
    controls.saveState();

    ground.position.y = bounds.min.y - 0.025;

  }

  // ENVIRONMENT LIGHTING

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

    scene.background.set(config.background);

    ambient.color.set(config.sky);
    ambient.intensity = config.ambient;

    sunlight.color.set(config.sun);
    sunlight.intensity = config.sunlight;

    fillLight.intensity = config.fill;

    renderer.toneMappingExposure = config.exposure;

    document.querySelectorAll(
      "#studio [data-bt-light]"
    ).forEach(button => {

      button.setAttribute(
        "aria-pressed",
        String(button.dataset.btLight === mode)
      );

    });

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
       "The environmental context around BioTree."]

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

        ground.visible = true;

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
            ground.visible = visible;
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
      "Play Canopy Animation",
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
      false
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
