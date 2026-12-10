
/* ==================================================
   HALOCYBERLIFE™
   HALO ADAPTIVE AUDIO ENGINE V2.2

   HARMONIC SANCTUARY
   Original procedural ambient music

   Independent music and interface effects
   Persistent visitor preferences
   Gesture-based audio activation
   Optimized audio resource management
   No external audio files required
   ================================================== */

(function () {

  "use strict";

  if (window.HaloAudio) return;

  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  /* ==================================================
     SYSTEM STATE
     ================================================== */

  let context = null;
  let master = null;
  let effectsBus = null;

  let ambientBus = null;
  let ambientNodes = [];

  let enabled = false;
  let muted = false;

  let volume = 0.22;

  let ambientEnabled = true;
  let navigationEnabled = true;
  let interactionEnabled = true;

  let activationRevision = 0;
  let reverbBuffer = null;

  const STORAGE_KEY = "halo-audio-preferences";

  /* ==================================================
     PERSISTENT VISITOR PREFERENCES
     ================================================== */

  function savePreferences() {

    try {

      localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify({

          version: 2,

          muted,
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

      ) || {};

      if (
        typeof saved.volume === "number" &&
        Number.isFinite(saved.volume)
      ) {

        volume = Math.max(
          0,
          Math.min(1, saved.volume)
        );

      }

      if (typeof saved.muted === "boolean") {

        muted = saved.muted;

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

      // Retain default preferences.

    }

  }

  loadPreferences();

  /* ==================================================
     PUBLIC STATE
     ================================================== */

  function getState() {

    return {

      enabled:
        enabled &&
        !muted &&
        !!context &&
        context.state === "running",

      muted,

      volume,

      ambientEnabled,
      navigationEnabled,
      interactionEnabled,

      musicPlaying:
        enabled &&
        !muted &&
        ambientEnabled &&
        !!ambientBus &&
        !!context &&
        context.state === "running" &&
        !document.hidden &&
        volume > 0,

      awaitingInteraction:
        !muted &&
        !enabled,

      contextState:
        context ? context.state : "uninitialized"

    };

  }

  function notifyState() {

    window.dispatchEvent(

      new CustomEvent(
        "halo-audio-statechange",
        { detail: getState() }
      )

    );

  }

  /* ==================================================
     AUDIO INITIALIZATION
     ================================================== */

  async function initialize() {

    if (!context) {

      context = new AudioContext();

      master = context.createGain();

      master.gain.value = 0;

      effectsBus = context.createGain();

      effectsBus.gain.value = 1;

      effectsBus.connect(master);

      const limiter =
        context.createDynamicsCompressor();

      limiter.threshold.value = -18;

      limiter.knee.value = 12;

      limiter.ratio.value = 8;

      limiter.attack.value = 0.003;

      limiter.release.value = 0.25;

      master.connect(limiter);

      limiter.connect(context.destination);

      context.addEventListener(

        "statechange",

        function () {

          if (context.state === "running") {

            synchronizePlayback();

          } else {

            stopAmbient();

          }

          notifyState();

        }

      );

    }

    if (context.state !== "running") {

      await context.resume();

    }

    return context.state === "running";

  }

  /* ==================================================
     SMOOTH AUDIO TRANSITIONS
     ================================================== */

  function changeGain(node, value, duration = 0.08) {

    if (!context || !node) return;

    const now = context.currentTime;

    if (
      typeof node.gain.cancelAndHoldAtTime === "function"
    ) {

      node.gain.cancelAndHoldAtTime(now);

    } else {

      node.gain.cancelScheduledValues(now);

    }

    node.gain.setTargetAtTime(

      value,

      now,

      duration

    );

  }

  function canPlay() {

    return (

      enabled &&
      !muted &&
      !!context &&
      context.state === "running" &&
      !document.hidden

    );

  }

  function synchronizePlayback() {

    if (!context || !master) return;

    const active = canPlay();

    changeGain(

      master,

      active ? volume : 0

    );

    if (
      active &&
      ambientEnabled &&
      volume > 0
    ) {

      startAmbient();

    } else {

      stopAmbient();

    }

  }

  /* ==================================================
     ORIGINAL ELECTRONIC TONES

     Independent from the ambient music.
     ================================================== */

  function tone(

    frequency,

    endFrequency,

    duration = 0.15,

    intensity = 0.08,

    type = "sine",

    delay = 0

  ) {

    if (
      !canPlay() ||
      !effectsBus ||
      volume === 0
    ) return;

    const oscillator =
      context.createOscillator();

    const envelope =
      context.createGain();

    const start =
      context.currentTime + delay;

    const end =
      start + duration;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(

      frequency,

      start

    );

    oscillator.frequency.exponentialRampToValueAtTime(

      Math.max(1, endFrequency),

      end

    );

    envelope.gain.setValueAtTime(

      0.0001,

      start

    );

    envelope.gain.exponentialRampToValueAtTime(

      Math.max(0.0001, intensity),

      start + 0.015

    );

    envelope.gain.exponentialRampToValueAtTime(

      0.0001,

      end

    );

    oscillator.connect(envelope);

    envelope.connect(effectsBus);

    oscillator.onended = function () {

      oscillator.disconnect();

      envelope.disconnect();

    };

    oscillator.start(start);

    oscillator.stop(end + 0.02);

  }

  /* ==================================================
     ORIGINAL HALOCYBERLIFE SOUND SIGNATURES
     ================================================== */

  function startup() {

    if (
      !interactionEnabled &&
      !navigationEnabled
    ) return;

    tone(330, 440, 0.18, 0.06);

    tone(
      440, 660, 0.22,
      0.05, "sine", 0.12
    );

    tone(
      660, 880, 0.30,
      0.035, "sine", 0.25
    );

  }

  function navigation() {

    if (!navigationEnabled) return;

    tone(520, 780, 0.12, 0.06);

    tone(
      780, 620, 0.14,
      0.035, "sine", 0.07
    );

  }

  function confirmation() {

    if (!interactionEnabled) return;

    tone(660, 880, 0.12, 0.05);

    tone(
      880, 1100, 0.16,
      0.03, "sine", 0.08
    );

  }

  function interaction() {

    if (!interactionEnabled) return;

    tone(440, 520, 0.09, 0.035);

  }

  /* ==================================================
     HALO HARMONIC SANCTUARY

     ORIGINAL MUSICAL COMPOSITION PRESERVED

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

    [
      130.81,
      196.00,
      261.63,
      329.63,
      493.88
    ],

    // Am7

    [
      110.00,
      164.81,
      261.63,
      329.63,
      392.00
    ],

    // Fmaj7

    [
      87.31,
      130.81,
      220.00,
      261.63,
      329.63
    ],

    // G6

    [
      98.00,
      146.83,
      196.00,
      246.94,
      329.63
    ],

    // Em7

    [
      82.41,
      164.81,
      196.00,
      246.94,
      293.66
    ],

    // Am7

    [
      110.00,
      164.81,
      220.00,
      261.63,
      392.00
    ],

    // Dm9 without fifth

    [
      146.83,
      174.61,
      261.63,
      329.63
    ],

    // Gsus4

    [
      98.00,
      146.83,
      196.00,
      261.63
    ]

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

  /* ==================================================
     OPTIMIZED SOFT REVERBERATION

     Reuses the original impulse response
     throughout the current page session.
     ================================================== */

  function createReverb() {

    if (!reverbBuffer) {

      const seconds = 3.5;

      const length = Math.floor(

        context.sampleRate * seconds

      );

      reverbBuffer = context.createBuffer(

        2,

        length,

        context.sampleRate

      );

      for (
        let channel = 0;
        channel < 2;
        channel++
      ) {

        const data =
          reverbBuffer.getChannelData(channel);

        for (let i = 0; i < length; i++) {

          data[i] =

            (Math.random() * 2 - 1) *

            Math.pow(
              1 - i / length,
              3.5
            );

        }

      }

    }

    const convolver =
      context.createConvolver();

    convolver.buffer = reverbBuffer;

    return convolver;

  }

  /* ==================================================
     ORIGINAL MUSICAL VOICE GENERATOR
     ================================================== */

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

    const oscillator =
      context.createOscillator();

    const envelope =
      context.createGain();

    const end = start + duration;

    oscillator.type = type;

    oscillator.frequency.value =
      frequency;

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

      Math.max(
        start + attack,
        end - release
      )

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

  /* ==================================================
     ORIGINAL WARM EVOLVING CHORD
     ================================================== */

  function playWarmChord(

    destination,

    notes,

    start,

    duration

  ) {

    notes.forEach(

      function (frequency, index) {

        const stagger =
          index * 0.15;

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

      }

    );

  }

  /* ==================================================
     ORIGINAL SOFT PIANO-LIKE NOTE
     ================================================== */

  function playPiano(

    destination,

    frequency,

    start

  ) {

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

  /* ==================================================
     ORIGINAL CRYSTALLINE CHIME
     ================================================== */

  function playChime(

    destination,

    frequency,

    start

  ) {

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

  /* ==================================================
     ORIGINAL EVOLVING MUSICAL SEQUENCE
     ================================================== */

  function scheduleMusic(

    generation,

    start

  ) {

    if (

      generation !== musicGeneration ||

      !canPlay() ||

      !ambientEnabled ||

      !ambientBus ||

      volume === 0

    ) {

      return;

    }

    const index =
      chordIndex % chords.length;

    const notes = chords[index];

    const melody = melodies[index];

    const chordDuration = BEAT * 8;

    /* Gentle overlapping chord transitions */

    playWarmChord(

      ambientBus,

      notes,

      start,

      chordDuration + 3.5

    );

    /* Spacious, calm melodic phrases */

    const melodyOrder = [

      0, 1, 2, 1, 3, 2

    ];

    const melodyTiming = [

      0.5,

      1.75,

      3.25,

      4.75,

      6.0,

      7.0

    ];

    melodyOrder.forEach(

      function (noteIndex, i) {

        playPiano(

          ambientBus,

          melody[noteIndex],

          start + melodyTiming[i] * BEAT

        );

      }

    );

    /* Occasional delicate high chime */

    if (index % 2 === 0) {

      playChime(

        ambientBus,

        melody[2] * 2,

        start + BEAT * 4

      );

    }

    chordIndex++;

    const nextStart =
      start + chordDuration;

    const delay = Math.max(

      100,

      (
        nextStart -
        context.currentTime -
        0.5
      ) * 1000

    );

    musicTimer = window.setTimeout(

      function () {

        scheduleMusic(

          generation,

          Math.max(

            nextStart,

            context.currentTime + 0.08

          )

        );

      },

      delay

    );

  }

  /* ==================================================
     START HARMONIC SANCTUARY
     ================================================== */

  function startAmbient() {

    if (

      !canPlay() ||

      !ambientEnabled ||

      ambientBus ||

      volume === 0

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

    const filter =
      context.createBiquadFilter();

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

    changeGain(

      ambientBus,

      1,

      1.2

    );

    scheduleMusic(

      musicGeneration,

      context.currentTime + 0.1

    );

  }

  /* ==================================================
     STOP MUSIC WITH GENTLE FADE

     Releases scheduled voices and audio nodes.
     Does not disable interface sounds.
     ================================================== */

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

    musicVoices.clear();

    ambientBus = null;

    ambientNodes = [];

    changeGain(

      oldBus,

      0,

      0.18

    );

    const stopTime =
      context.currentTime + 0.9;

    oldVoices.forEach(

      function (voice) {

        try {

          voice.oscillator.stop(stopTime);

        } catch (error) {

          // Voice has already ended.

        }

      }

    );

    window.setTimeout(

      function () {

        oldBus.disconnect();

        oldNodes.forEach(

          function (node) {

            node.disconnect();

          }

        );

        oldVoices.forEach(

          function (voice) {

            voice.oscillator.disconnect();

            voice.envelope.disconnect();

          }

        );

      },

      1100

    );

  }

  /* ==================================================
     ADAPTIVE MASTER POWER
     ================================================== */

  async function activate(explicit = false) {

    if (!explicit && muted) return false;

    if (explicit) {

      muted = false;

      savePreferences();

    }

    const revision = activationRevision;

    try {

      const running = await initialize();

      if (

        revision !== activationRevision ||

        muted ||

        !running

      ) {

        return false;

      }

      const wasEnabled = enabled;

      enabled = true;

      synchronizePlayback();

      if (!wasEnabled) {

        startup();

      }

      notifyState();

      return true;

    } catch (error) {

      if (revision === activationRevision) {

        enabled = false;

        synchronizePlayback();

        notifyState();

      }

      return false;

    }

  }

  function enable() {

    return activate(true);

  }

  function disable() {

    activationRevision++;

    muted = true;

    enabled = false;

    synchronizePlayback();

    savePreferences();

    notifyState();

  }

  /* ==================================================
     MASTER VOLUME
     ================================================== */

  function setVolume(value) {

    const next = Number(value);

    if (!Number.isFinite(next)) return;

    volume = Math.max(

      0,

      Math.min(1, next)

    );

    synchronizePlayback();

    savePreferences();

    notifyState();

  }

  /* ==================================================
     INDEPENDENT SOUND LAYERS
     ================================================== */

  function setAmbient(value) {

    ambientEnabled = Boolean(value);

    synchronizePlayback();

    savePreferences();

    notifyState();

  }

  function setNavigation(value) {

    navigationEnabled = Boolean(value);

    savePreferences();

    notifyState();

  }

  function setInteraction(value) {

    interactionEnabled = Boolean(value);

    savePreferences();

    notifyState();

  }

  /* ==================================================
     AUTOMATIC GESTURE-BASED ACTIVATION

     Respects browser autoplay restrictions.
     Never overrides a visitor's saved master mute.
     ================================================== */

  function handleFirstInteraction(event) {

    if (

      !event.isTrusted ||

      muted ||

      document.hidden

    ) {

      return;

    }

    if (

      enabled &&

      context &&

      context.state === "running"

    ) {

      return;

    }

    if (

      !ambientEnabled &&

      !navigationEnabled &&

      !interactionEnabled

    ) {

      return;

    }

    const target = event.target;

    const isElement =
      target instanceof Element;

    // Audio controls handle their own activation.

    if (

      isElement &&

      target.closest("#halo-audio-root")

    ) {

      return;

    }

    const isLink =

      isElement &&

      !!target.closest("a[href]");

    const button = isElement

      ? target.closest("button")

      : null;

    const isButton =

      !!button &&

      !button.disabled;

    activate(false).then(

      function (success) {

        if (!success) return;

        // First website interaction receives feedback.
        // Later effects are handled by the audio UI.

        if (isLink) {

          navigation();

        } else if (isButton) {

          interaction();

        }

      }

    );

  }

  document.addEventListener(

    "click",

    handleFirstInteraction,

    true

  );

  /* ==================================================
     BACKGROUND TAB OPTIMIZATION
     ================================================== */

  document.addEventListener(

    "visibilitychange",

    function () {

      synchronizePlayback();

      notifyState();

    }

  );

  window.addEventListener(

    "pageshow",

    function () {

      synchronizePlayback();

      notifyState();

    }

  );

  /* ==================================================
     SYNCHRONIZE PREFERENCES BETWEEN OPEN TABS
     ================================================== */

  window.addEventListener(

    "storage",

    function (event) {

      if (event.key !== STORAGE_KEY) return;

      if (event.newValue === null) return;

      loadPreferences();

      if (muted) {

        activationRevision++;

        enabled = false;

      }

      synchronizePlayback();

      notifyState();

    }

  );

  /* ==================================================
     PUBLIC HALO AUDIO INTERFACE

     Compatible with existing V2.1 controls.
     Additional state events support V2.2 ribbon.
     ================================================== */

  window.HaloAudio = Object.freeze({

    version: "2.2.0",

    enable,

    disable,

    setVolume,

    setAmbient,

    setNavigation,

    setInteraction,

    navigation,

    confirmation,

    interaction,

    getState

  });

})();
