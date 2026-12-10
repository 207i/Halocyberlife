
/* ==================================================
   HALOCYBERLIFE™
   HALO AUDIO ENGINE V1.0

   Original procedural sound synthesis
   Web Audio API
   No external audio files required
   ================================================== */

(function () {

  "use strict";

  if (window.HaloAudio) return;

  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  let context = null;
  let master = null;
  let ambientBus = null;
  let ambientNodes = [];
  let enabled = false;
  let volume = 0.25;
  let ambientEnabled = true;
  let navigationEnabled = true;
  let interactionEnabled = false;

  const STORAGE_KEY = "halo-audio-preferences";

  /* VISITOR PREFERENCES */

  function savePreferences() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          volume,
          ambientEnabled,
          navigationEnabled,
          interactionEnabled
        })
      );
    } catch (error) {
      // Audio remains usable without local storage.
    }
  }

  function loadPreferences() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      if (typeof saved.volume === "number" &&
          Number.isFinite(saved.volume)) {
        volume = Math.max(0, Math.min(1, saved.volume));
      }

      if (typeof saved.ambientEnabled === "boolean") {
        ambientEnabled = saved.ambientEnabled;
      }

      if (typeof saved.navigationEnabled === "boolean") {
        navigationEnabled = saved.navigationEnabled;
      }

      if (typeof saved.interactionEnabled === "boolean") {
        interactionEnabled = saved.interactionEnabled;
      }

    } catch (error) {
      // Use safe default preferences.
    }
  }

  loadPreferences();

  /* INITIALIZE AUDIO */

  async function initialize() {

    if (!context) {

      context = new AudioContext();

      master = context.createGain();
      master.gain.value = 0;

      const limiter = context.createDynamicsCompressor();

      limiter.threshold.value = -18;
      limiter.knee.value = 12;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.25;

      master.connect(limiter);
      limiter.connect(context.destination);

    }

    if (context.state !== "running") {
      await context.resume();
    }

  }

  /* SMOOTH VOLUME TRANSITIONS */

  function changeGain(node, value, duration = 0.08) {

    if (!context || !node) return;

    const now = context.currentTime;

    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(
      value,
      now,
      duration
    );

  }

  /* ORIGINAL ELECTRONIC TONE */

  function tone(
    frequency,
    endFrequency,
    duration = 0.15,
    intensity = 0.08,
    type = "sine",
    delay = 0
  ) {

    if (!enabled || !context || !master) return;

    if (context.state !== "running") return;

    const oscillator = context.createOscillator();
    const envelope = context.createGain();

    const start = context.currentTime + delay;
    const end = start + duration;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      start
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, endFrequency),
      end
    );

    envelope.gain.setValueAtTime(0.0001, start);

    envelope.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, intensity),
      start + 0.015
    );

    envelope.gain.exponentialRampToValueAtTime(
      0.0001,
      end
    );

    oscillator.connect(envelope);
    envelope.connect(master);

    oscillator.start(start);
    oscillator.stop(end + 0.02);

    oscillator.onended = function () {
      oscillator.disconnect();
      envelope.disconnect();
    };

  }

  /* HALOCYBERLIFE SOUND SIGNATURES */

  function startup() {

    tone(330, 440, 0.18, 0.06);
    tone(440, 660, 0.22, 0.05, "sine", 0.12);
    tone(660, 880, 0.30, 0.035, "sine", 0.25);

  }

  function navigation() {

    if (!navigationEnabled) return;

    tone(520, 780, 0.12, 0.06);
    tone(780, 620, 0.14, 0.035, "sine", 0.07);

  }

  function confirmation() {

    if (!interactionEnabled) return;

    tone(660, 880, 0.12, 0.05);
    tone(880, 1100, 0.16, 0.03, "sine", 0.08);

  }

  function interaction() {

    if (!interactionEnabled) return;

    tone(440, 520, 0.09, 0.035);

  }

  /* AMBIENT SOUND FIELD */

  function startAmbient() {

    if (!enabled || !ambientEnabled ||
        !context || ambientNodes.length ||
        document.hidden) return;

    ambientBus = context.createGain();
    ambientBus.gain.value = 0;

    ambientBus.connect(master);

    const frequencies = [
      110,
      164.81,
      220,
      329.63
    ];

    frequencies.forEach(function (frequency, index) {

      const oscillator = context.createOscillator();
      const voiceGain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      voiceGain.gain.value =
        0.018 / (index + 1);

      oscillator.connect(voiceGain);
      voiceGain.connect(ambientBus);

      const modulation = context.createOscillator();
      const modulationGain = context.createGain();

      modulation.frequency.value =
        0.07 + index * 0.025;

      modulationGain.gain.value =
        0.004 / (index + 1);

      modulation.connect(modulationGain);
      modulationGain.connect(voiceGain.gain);

      oscillator.start();
      modulation.start();

      ambientNodes.push({
        oscillator,
        voiceGain,
        modulation,
        modulationGain
      });

    });

    changeGain(ambientBus, 1, 0.8);

  }

  function stopAmbient() {

    if (!ambientBus || !context) return;

    const oldBus = ambientBus;
    const oldNodes = ambientNodes.slice();

    ambientNodes = [];
    ambientBus = null;

    changeGain(oldBus, 0, 0.15);

    const stopTime = context.currentTime + 0.8;

    oldNodes.forEach(function (node) {

      node.oscillator.onended = function () {
        node.oscillator.disconnect();
        node.voiceGain.disconnect();
      };

      node.modulation.onended = function () {
        node.modulation.disconnect();
        node.modulationGain.disconnect();
      };

      node.oscillator.stop(stopTime);
      node.modulation.stop(stopTime);

    });

    window.setTimeout(function () {
      oldBus.disconnect();
    }, 1000);

  }

  /* MASTER POWER */

  async function enable() {

    try {

      await initialize();

      if (context.state !== "running") {
        return false;
      }

      enabled = true;

      changeGain(
        master,
        document.hidden ? 0 : volume
      );

      startup();
      startAmbient();

      return true;

    } catch (error) {

      enabled = false;
      return false;

    }

  }

  function disable() {

    enabled = false;

    stopAmbient();
    changeGain(master, 0);

  }

  /* MASTER VOLUME */

  function setVolume(value) {

    const next = Number(value);

    if (!Number.isFinite(next)) return;

    volume = Math.max(
      0,
      Math.min(1, next)
    );

    if (enabled && !document.hidden) {
      changeGain(master, volume);
    }

    savePreferences();

  }

  /* SOUND LAYER CONTROLS */

  function setAmbient(value) {

    ambientEnabled = Boolean(value);

    if (ambientEnabled && enabled) {
      startAmbient();
    } else {
      stopAmbient();
    }

    savePreferences();

  }

  function setNavigation(value) {

    navigationEnabled = Boolean(value);
    savePreferences();

  }

  function setInteraction(value) {

    interactionEnabled = Boolean(value);
    savePreferences();

  }

  /* QUIET AUDIO WHEN TAB IS HIDDEN */

  document.addEventListener(
    "visibilitychange",
    function () {

      if (!enabled) return;

      if (document.hidden) {

        changeGain(master, 0);
        stopAmbient();

      } else {

        changeGain(master, volume);
        startAmbient();

      }

    }
  );

  /* PUBLIC AUDIO INTERFACE */

  window.HaloAudio = Object.freeze({

    version: "1.0.0",

    enable,
    disable,
    setVolume,
    setAmbient,
    setNavigation,
    setInteraction,

    navigation,
    confirmation,
    interaction,

    getState: function () {

      return {
        enabled,
        volume,
        ambientEnabled,
        navigationEnabled,
        interactionEnabled
      };

    }

  });

})();

