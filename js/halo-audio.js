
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

    
  /* ==================================================
     HALO HARMONIC SANCTUARY V2.0
     Original procedural ambient music

     Warm harmonic pads
     Soft melodic notes
     Crystalline overtones
     Evolving major-key chord progression
     ================================================== */

  let musicTimer = null;
  let chordIndex = 0;
  let musicGeneration = 0;

  const musicVoices = new Set();

  const TEMPO = 60;
  const BEAT = 60 / TEMPO;

  /* ORIGINAL HARMONIC PROGRESSION */

  const chords = [

    // Cmaj7
    [130.81, 196.00, 261.63, 329.63, 493.88],

    // Am7
    [110.00, 164.81, 261.63, 329.63, 392.00],

    // Fmaj7
    [87.31, 130.81, 220.00, 261.63, 329.63],

    // G6
    [98.00, 146.83, 196.00, 246.94, 329.63],

    // Em7
    [82.41, 164.81, 196.00, 246.94, 293.66],

    // Am7
    [110.00, 164.81, 220.00, 261.63, 392.00],

    // Dm9 without fifth
    [146.83, 174.61, 261.63, 329.63],

    // Gsus4
    [98.00, 146.83, 196.00, 261.63]

  ];

  /* ORIGINAL MELODIC PALETTE */

  const melodies = [

    [523.25, 659.25, 783.99, 493.88],
    [440.00, 523.25, 659.25, 783.99],
    [440.00, 523.25, 659.25, 698.46],
    [392.00, 493.88, 587.33, 659.25],
    [392.00, 493.88, 587.33, 659.25],
    [440.00, 523.25, 659.25, 783.99],
    [293.66, 349.23, 523.25, 659.25],
    [392.00, 523.25, 587.33, 783.99]

  ];

  /* SOFT REVERBERATION */

  function createReverb() {

    const seconds = 3.5;
    const length = Math.floor(
      context.sampleRate * seconds
    );

    const impulse = context.createBuffer(
      2,
      length,
      context.sampleRate
    );

    for (let channel = 0; channel < 2; channel++) {

      const data = impulse.getChannelData(channel);

      for (let i = 0; i < length; i++) {

        data[i] =
          (Math.random() * 2 - 1) *
          Math.pow(1 - i / length, 3.5);

      }

    }

    const convolver = context.createConvolver();

    convolver.buffer = impulse;

    return convolver;

  }

  /* MUSICAL VOICE GENERATOR */

  function musicVoice(
    destination,
    frequency,
    start,
    duration,
    attack,
    release,
    intensity,
    type = "sine"
  ) {

    const oscillator = context.createOscillator();
    const envelope = context.createGain();

    const end = start + duration;

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    envelope.gain.setValueAtTime(
      0.0001,
      start
    );

    envelope.gain.exponentialRampToValueAtTime(
      intensity,
      start + attack
    );

    envelope.gain.setValueAtTime(
      intensity,
      Math.max(start + attack, end - release)
    );

    envelope.gain.exponentialRampToValueAtTime(
      0.0001,
      end
    );

    oscillator.connect(envelope);
    envelope.connect(destination);

    const voice = {
      oscillator,
      envelope
    };

    musicVoices.add(voice);

    oscillator.onended = function () {

      oscillator.disconnect();
      envelope.disconnect();

      musicVoices.delete(voice);

    };

    oscillator.start(start);
    oscillator.stop(end + 0.05);

  }

  /* WARM EVOLVING CHORD */

  function playWarmChord(
    destination,
    notes,
    start,
    duration
  ) {

    notes.forEach(function (frequency, index) {

      const stagger = index * 0.15;

      // Fundamental voice

      musicVoice(
        destination,
        frequency,
        start + stagger,
        duration,
        2.2,
        3.0,
        0.019 / Math.sqrt(index + 1),
        "sine"
      );

      // Soft harmonic texture

      musicVoice(
        destination,
        frequency * 2,
        start + stagger,
        duration,
        3.0,
        3.5,
        0.0025 / Math.sqrt(index + 1),
        "sine"
      );

      // Slight detuning for depth

      musicVoice(
        destination,
        frequency * 1.0015,
        start + stagger,
        duration,
        3.5,
        3.5,
        0.004,
        "sine"
      );

    });

  }

  /* SOFT PIANO-LIKE NOTE */

  function playPiano(destination, frequency, start) {

    musicVoice(
      destination,
      frequency,
      start,
      3.2,
      0.035,
      3.0,
      0.017,
      "sine"
    );

    musicVoice(
      destination,
      frequency * 2,
      start,
      1.5,
      0.015,
      1.35,
      0.004,
      "sine"
    );

    musicVoice(
      destination,
      frequency * 3,
      start,
      0.65,
      0.015,
      0.55,
      0.0015,
      "sine"
    );

  }

  /* CRYSTALLINE CHIME */

  function playChime(destination, frequency, start) {

    musicVoice(
      destination,
      frequency,
      start,
      4.5,
      0.18,
      4.0,
      0.006,
      "sine"
    );

    musicVoice(
      destination,
      frequency * 2.01,
      start,
      2.0,
      0.08,
      1.8,
      0.0015,
      "sine"
    );

  }

  /* EVOLVING MUSICAL SEQUENCE */

  function scheduleMusic(generation, start) {

    if (
      generation !== musicGeneration ||
      !enabled ||
      !ambientEnabled ||
      !ambientBus ||
      document.hidden
    ) {
      return;
    }

    const index = chordIndex % chords.length;

    const notes = chords[index];
    const melody = melodies[index];

    const chordDuration = BEAT * 8;

    // Gentle overlapping chord transitions.

    playWarmChord(
      ambientBus,
      notes,
      start,
      chordDuration + 3.5
    );

    // Spacious, calm melodic phrases.

    const melodyOrder = [
      0,
      1,
      2,
      1,
      3,
      2
    ];

    const melodyTiming = [
      0.5,
      1.75,
      3.25,
      4.75,
      6.0,
      7.0
    ];

    melodyOrder.forEach(function (noteIndex, i) {

      playPiano(
        ambientBus,
        melody[noteIndex],
        start + melodyTiming[i] * BEAT
      );

    });

    // Occasional delicate high chime.

    if (index % 2 === 0) {

      playChime(
        ambientBus,
        melody[2] * 2,
        start + BEAT * 4
      );

    }

    chordIndex++;

    const nextStart = start + chordDuration;

    const delay = Math.max(
      100,
      (nextStart - context.currentTime - 0.5) * 1000
    );

    musicTimer = window.setTimeout(function () {

      scheduleMusic(
        generation,
        Math.max(
          nextStart,
          context.currentTime + 0.08
        )
      );

    }, delay);

  }

  /* START HARMONIC SANCTUARY */

  function startAmbient() {

    if (
      !enabled ||
      !ambientEnabled ||
      !context ||
      context.state !== "running" ||
      ambientBus ||
      document.hidden
    ) {
      return;
    }

    musicGeneration++;

    chordIndex = 0;

    ambientBus = context.createGain();

    ambientBus.gain.value = 0;

    const output = context.createGain();
    const dry = context.createGain();
    const wet = context.createGain();

    const filter = context.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.value = 3500;
    filter.Q.value = 0.3;

    dry.gain.value = 0.75;
    wet.gain.value = 0.22;
    output.gain.value = 0.8;

    const reverb = createReverb();

    ambientBus.connect(filter);

    filter.connect(dry);
    dry.connect(output);

    filter.connect(reverb);
    reverb.connect(wet);
    wet.connect(output);

    output.connect(master);

    ambientNodes = [
      filter,
      dry,
      wet,
      reverb,
      output
    ];

    changeGain(ambientBus, 1, 1.2);

    scheduleMusic(
      musicGeneration,
      context.currentTime + 0.1
    );

  }

  /* STOP WITH A GENTLE FADE */

  function stopAmbient() {

    musicGeneration++;

    if (musicTimer !== null) {

      window.clearTimeout(musicTimer);
      musicTimer = null;

    }

    if (!ambientBus || !context) return;

    const oldBus = ambientBus;
    const oldNodes = ambientNodes.slice();

    const oldVoices = Array.from(musicVoices);

    ambientBus = null;
    ambientNodes = [];

    changeGain(oldBus, 0, 0.18);

    const stopTime = context.currentTime + 0.9;

    oldVoices.forEach(function (voice) {

      try {
        voice.oscillator.stop(stopTime);
      } catch (error) {
        // Voice has already ended.
      }

    });

    window.setTimeout(function () {

      oldBus.disconnect();

      oldNodes.forEach(function (node) {
        node.disconnect();
      });

    }, 1100);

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

