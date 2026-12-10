
/* ==================================================
   HALOCYBERLIFE™
   HALO ADAPTIVE SONIC INTERFACE V2.2

   HARMONIC SANCTUARY

   Ultra-thin retractable audio ribbon
   Hidden by default
   Independent audio settings
   Persistent master mute
   Automatic audio state synchronization
   Keyboard and mobile accessibility

   Requires: halo-audio.js V2.2
   ================================================== */

(function () {

  "use strict";

  function initializeAudioInterface() {

    if (!window.HaloAudio) return;

    if (document.getElementById("halo-audio-root")) {
      return;
    }

    const audio = window.HaloAudio;

    /* ==================================================
       INTERFACE STYLES
       ================================================== */

    const style = document.createElement("style");

    style.id = "halo-audio-styles";

    style.textContent = `

      #halo-audio-root {

        --ha-cyan: #22d3ee;
        --ha-green: #6ee7b7;
        --ha-text: #e2e8f0;
        --ha-muted: #aab3d6;
        --ha-border: rgba(34,211,238,.30);

        --ha-width: 235px;
        --ha-edge: 36px;

        position: fixed;

        right: 0;

        bottom: calc(
          85px + env(safe-area-inset-bottom, 0px)
        );

        width: var(--ha-width);

        max-width: calc(100vw - 12px);

        z-index: 9000;

        overflow: hidden;

        font-family: Inter, Arial, sans-serif;

        font-size: 12px;

        color: var(--ha-text);

        transition:
          width .35s cubic-bezier(.22,1,.36,1);

      }

      #halo-audio-root * {
        box-sizing: border-box;
      }

      #halo-audio-root [hidden] {
        display: none !important;
      }

      #halo-audio-root button,
      #halo-audio-root input {

        font: inherit;

      }

      #halo-audio-root button {

        cursor: pointer;

        -webkit-tap-highlight-color: transparent;

      }

      #halo-audio-root button:focus-visible,
      #halo-audio-root input:focus-visible {

        outline: 2px solid var(--ha-cyan);

        outline-offset: -3px;

      }

      /* ==================================================
         ULTRA-THIN AUDIO SHELL
         ================================================== */

      #halo-audio-root .ha-shell {

        width: var(--ha-width);

        max-width: calc(100vw - 12px);

        max-height: calc(100vh - 200px);
        max-height: calc(100dvh - 200px);

        display: flex;

        flex-direction: column;

        overflow: hidden;

        border: 1px solid var(--ha-border);

        border-right: 0;

        border-radius: 10px 0 0 10px;

        background: rgba(8,13,25,.98);

        transform: translateX(0);

        opacity: 1;

        transition:
          transform .35s cubic-bezier(.22,1,.36,1),
          opacity .25s ease;

      }

      /* ==================================================
         MAIN HORIZONTAL RIBBON
         ================================================== */

      #halo-audio-root .ha-ribbon {

        display: flex;

        align-items: center;

        gap: 3px;

        min-height: 44px;

        padding: 3px 4px;

        flex-shrink: 0;

      }

      #halo-audio-root .ha-icon-button {

        display: inline-flex;

        align-items: center;

        justify-content: center;

        width: 30px;

        height: 36px;

        flex-shrink: 0;

        padding: 5px;

        border: 0;

        border-radius: 5px;

        color: var(--ha-cyan);

        background: transparent;

        transition:
          color .2s ease,
          background .2s ease;

      }

      #halo-audio-root .ha-icon-button:hover {

        background: rgba(34,211,238,.08);

      }

      #halo-audio-root .ha-icon-button:disabled {

        opacity: .5;

        cursor: wait;

      }

      #halo-audio-root .ha-icon-button.ha-active {

        color: var(--ha-green);

      }

      #halo-audio-root .ha-icon-button.ha-muted {

        color: #8395a3;

      }

      #halo-audio-root svg {

        display: block;

        width: 17px;

        height: 17px;

        fill: none;

        stroke: currentColor;

        stroke-width: 1.7;

        stroke-linecap: round;

        stroke-linejoin: round;

      }

      /* ==================================================
         COMPACT WAVEFORM

         Decorative animation, not measured telemetry.
         ================================================== */

      #halo-audio-root .ha-waveform {

        display: flex;

        align-items: center;

        justify-content: center;

        flex: 1;

        min-width: 0;

        height: 34px;

        gap: 2px;

        overflow: hidden;

      }

      #halo-audio-root .ha-waveform span {

        display: block;

        width: 2px;

        height: 2px;

        flex: 0 0 2px;

        border-radius: 2px;

        background: #52647c;

      }

      #halo-audio-root
      .ha-waveform.ha-playing span {

        height: var(--ha-height);

        background: var(--ha-cyan);

        animation:

          haloRibbonPulse

          var(--ha-speed)

          ease-in-out

          infinite alternate;

        animation-delay: var(--ha-delay);

      }

      #halo-audio-root
      .ha-waveform.ha-playing span:nth-child(4n) {

        background: #a78bfa;

      }

      @keyframes haloRibbonPulse {

        from {

          transform: scaleY(.25);

          opacity: .5;

        }

        to {

          transform: scaleY(1);

          opacity: 1;

        }

      }

      /* ==================================================
         INDEPENDENT SETTINGS DRAWER
         ================================================== */

      #halo-audio-root .ha-settings {

        display: grid;

        grid-template-rows: 0fr;

        min-height: 0;

        overflow: hidden;

        opacity: 0;

        transition:

          grid-template-rows .3s ease,

          opacity .2s ease;

      }

      #halo-audio-root
      .ha-settings.ha-expanded {

        grid-template-rows: 1fr;

        opacity: 1;

      }

      #halo-audio-root .ha-settings-inner {

        min-height: 0;

        overflow-y: auto;

        scrollbar-width: thin;

        scrollbar-color:

          #284653

          transparent;

      }

      #halo-audio-root .ha-settings-content {

        padding: 13px;

        border-top:

          1px solid rgba(255,255,255,.08);

      }

      #halo-audio-root .ha-brand {

        margin: 0 0 5px;

        color: var(--ha-cyan);

        font-size: 8px;

        letter-spacing: .12em;

        font-weight: 600;

      }

      #halo-audio-root .ha-title {

        margin: 0 0 16px;

        color: var(--ha-text);

        font-size: 13px;

        font-weight: 600;

        line-height: 1.4;

      }

      #halo-audio-root .ha-row {

        display: flex;

        align-items: center;

        justify-content: space-between;

        gap: 8px;

        margin-bottom: 8px;

      }

      #halo-audio-root .ha-label {

        color: var(--ha-muted);

        font-size: 11px;

      }

      #halo-audio-root .ha-volume-value {

        color: var(--ha-cyan);

        font-size: 11px;

        font-weight: 600;

      }

      #halo-audio-root .ha-volume {

        display: block;

        width: 100%;

        margin: 0 0 16px;

        accent-color: var(--ha-cyan);

        cursor: pointer;

      }

      #halo-audio-root .ha-option {

        display: flex;

        align-items: center;

        gap: 9px;

        min-height: 30px;

        margin: 3px 0;

        color: var(--ha-text);

        font-size: 11px;

        cursor: pointer;

      }

      #halo-audio-root .ha-option input {

        width: 15px;

        height: 15px;

        margin: 0;

        accent-color: var(--ha-cyan);

      }

      #halo-audio-root .ha-message {

        margin: 12px 0 0;

        color: var(--ha-muted);

        font-size: 10px;

        line-height: 1.5;

      }

      #halo-audio-root .ha-footer {

        margin-top: 12px;

        padding-top: 10px;

        border-top:

          1px solid rgba(255,255,255,.06);

        color: #8395a3;

        font-size: 8px;

        line-height: 1.7;

        letter-spacing: .08em;

        text-align: center;

      }

      #halo-audio-root .ha-settings-arrow {

        transition: transform .25s ease;

      }

      #halo-audio-root
      #ha-settings-toggle[aria-expanded="true"]
      .ha-settings-arrow {

        transform: rotate(180deg);

      }

      /* ==================================================
         DISCREET EDGE TAB

         Separate expand and mute controls.
         ================================================== */

      #halo-audio-root .ha-edge {

        position: absolute;

        bottom: 0;

        right: 0;

        display: flex;

        flex-direction: column;

        align-items: center;

        width: var(--ha-edge);

        overflow: hidden;

        border: 1px solid var(--ha-border);

        border-right: 0;

        border-radius: 8px 0 0 8px;

        background: #0a101d;

        opacity: 0;

        visibility: hidden;

        pointer-events: none;

        transition:
          opacity .25s ease,
          visibility .25s ease;

      }

      #halo-audio-root .ha-edge button {

        display: flex;

        align-items: center;

        justify-content: center;

        width: 100%;

        height: 35px;

        padding: 5px;

        border: 0;

        background: transparent;

        color: var(--ha-cyan);

      }

      #halo-audio-root .ha-edge button:hover {

        background: rgba(34,211,238,.08);

      }

      #halo-audio-root #ha-edge-mute {

        border-top:

          1px solid rgba(34,211,238,.12);

      }

      #halo-audio-root
      #ha-edge-mute.ha-active {

        color: var(--ha-green);

      }

      #halo-audio-root
      #ha-edge-mute.ha-muted {

        color: #8395a3;

      }

      #halo-audio-root.ha-collapsed {

        width: var(--ha-edge);

      }

      #halo-audio-root.ha-collapsed .ha-shell {

        transform: translateX(100%);

        opacity: 0;

        pointer-events: none;

      }

      #halo-audio-root.ha-collapsed .ha-edge {

        position: relative;

        opacity: 1;

        visibility: visible;

        pointer-events: auto;

      }

      #halo-audio-root.ha-collapsed .ha-shell {

        position: absolute;

        bottom: 0;

        right: 0;

      }

      /* ==================================================
         SCREEN READER STATUS
         ================================================== */

      #halo-audio-root .ha-sr-only {

        position: absolute;

        width: 1px;

        height: 1px;

        padding: 0;

        overflow: hidden;

        clip-path: inset(50%);

        white-space: nowrap;

      }

      /* ==================================================
         MOBILE OPTIMIZATION
         ================================================== */

      @media (max-width: 600px) {

        #halo-audio-root {

          --ha-width: 225px;

          --ha-edge: 44px;

          bottom: calc(

            75px +

            env(safe-area-inset-bottom, 0px)

          );

        }

        #halo-audio-root .ha-ribbon {

          min-height: 48px;

        }

        #halo-audio-root .ha-icon-button {

          width: 36px;

          height: 44px;

        }

        #halo-audio-root .ha-waveform {

          gap: 1px;

        }

        #halo-audio-root .ha-waveform span {

          width: 2px;

          flex-basis: 2px;

        }

        #halo-audio-root .ha-edge button {

          height: 44px;

        }

      }

      @media (max-height: 500px) {

        #halo-audio-root {

          bottom: 12px;

        }

        #halo-audio-root .ha-shell {

          max-height: calc(100vh - 30px);

          max-height: calc(100dvh - 30px);

        }

      }

      /* ACCESSIBILITY */

      @media (prefers-reduced-motion: reduce) {

        #halo-audio-root,
        #halo-audio-root * {

          animation: none !important;

          transition: none !important;

        }

      }

      @media print {

        #halo-audio-root {

          display: none !important;

        }

      }

    `;

    document.head.appendChild(style);

    /* ==================================================
       ORIGINAL INTERFACE ICONS
       ================================================== */

    const speakerIcon = `

      <svg viewBox="0 0 24 24"

        aria-hidden="true">

        <path d="M3 9v6h4l5 4V5L7 9H3z"/>

        <path d="M16 9a4 4 0 0 1 0 6"/>

        <path d="M19 6a8 8 0 0 1 0 12"/>

      </svg>

    `;

    const mutedIcon = `

      <svg viewBox="0 0 24 24"

        aria-hidden="true">

        <path d="M3 9v6h4l5 4V5L7 9H3z"/>

        <path d="m16 10 5 5m0-5-5 5"/>

      </svg>

    `;

    const waitingIcon = `

      <svg viewBox="0 0 24 24"

        aria-hidden="true">

        <path d="m8 5 12 7-12 7z"/>

      </svg>

    `;

    /* ==================================================
       INTERFACE MARKUP
       ================================================== */

    const root = document.createElement("div");

    root.id = "halo-audio-root";

    root.className = "ha-collapsed";

    root.innerHTML = `

      <section

        class="ha-shell"

        id="ha-shell"

        aria-label="HaloCyberLife audio controls"

        aria-hidden="true"

        inert>

        <!-- THIN HORIZONTAL RIBBON -->

        <div class="ha-ribbon">

          <button

            type="button"

            id="ha-mute"

            class="ha-icon-button"

            aria-label="Mute website audio"

            title="Mute website audio">

            \${speakerIcon}

          </button>

          <div

            class="ha-waveform"

            id="ha-waveform"

            aria-hidden="true"

            title="Decorative sound animation">

          </div>

          <button

            type="button"

            id="ha-settings-toggle"

            class="ha-icon-button"

            aria-label="Audio settings"

            aria-expanded="false"

            aria-controls="ha-settings"

            title="Audio settings">

            <svg

              class="ha-settings-arrow"

              viewBox="0 0 24 24"

              aria-hidden="true">

              <path d="m6 9 6 6 6-6"/>

            </svg>

          </button>

          <button

            type="button"

            id="ha-collapse"

            class="ha-icon-button"

            aria-label="Hide audio ribbon"

            title="Hide audio ribbon">

            <svg

              viewBox="0 0 24 24"

              aria-hidden="true">

              <path d="m9 6 6 6-6 6"/>

            </svg>

          </button>

        </div>

        <!-- INDEPENDENT SETTINGS DRAWER -->

        <div

          class="ha-settings"

          id="ha-settings"

          aria-hidden="true"

          inert>

          <div class="ha-settings-inner">

            <div class="ha-settings-content">

              <p class="ha-brand">

                HALOCYBERLIFE™ AUDIO

              </p>

              <h2 class="ha-title">

                Harmonic Sanctuary

              </h2>

              <div class="ha-row">

                <label

                  class="ha-label"

                  for="ha-volume">

                  Master volume

                </label>

                <span

                  class="ha-volume-value"

                  id="ha-volume-value">

                  22%

                </span>

              </div>

              <input

                type="range"

                class="ha-volume"

                id="ha-volume"

                min="0"

                max="100"

                step="1"

                value="22"/>

              <label class="ha-option">

                <input

                  type="checkbox"

                  id="ha-ambient"/>

                Ambient music

              </label>

              <label class="ha-option">

                <input

                  type="checkbox"

                  id="ha-navigation"/>

                Navigation sounds

              </label>

              <label class="ha-option">

                <input

                  type="checkbox"

                  id="ha-effects"/>

                Button sounds

              </label>

              <p

                class="ha-message"

                id="ha-message">

                Audio activates after interaction.

              </p>

              <div class="ha-footer">

                ORIGINAL PROCEDURAL MUSIC<br/>

                ADAPTIVE SONIC INTERFACE V2.2

              </div>

            </div>

          </div>

        </div>

      </section>

      <!-- DISCREET COLLAPSED EDGE TAB -->

      <div

        class="ha-edge"

        id="ha-edge">

        <button

          type="button"

          id="ha-expand"

          aria-label="Open audio ribbon"

          aria-controls="ha-shell"

          aria-expanded="false"

          title="Open audio ribbon">

          <svg

            viewBox="0 0 24 24"

            aria-hidden="true">

            <path d="m15 6-6 6 6 6"/>

          </svg>

        </button>

        <button

          type="button"

          id="ha-edge-mute"

          aria-label="Mute website audio"

          title="Mute website audio">

          \${speakerIcon}

        </button>

      </div>

      <!-- ACCESSIBLE STATUS ANNOUNCEMENT -->

      <div

        id="ha-status"

        class="ha-sr-only"

        role="status"

        aria-live="polite">

      </div>

    `.replaceAll("\\\${speakerIcon}", speakerIcon);

    document.body.appendChild(root);

    /* ==================================================
       CONTROL REFERENCES
       ================================================== */

    const shell =
      root.querySelector("#ha-shell");

    const edge =
      root.querySelector("#ha-edge");

    const expand =
      root.querySelector("#ha-expand");

    const collapse =
      root.querySelector("#ha-collapse");

    const mute =
      root.querySelector("#ha-mute");

    const edgeMute =
      root.querySelector("#ha-edge-mute");

    const waveform =
      root.querySelector("#ha-waveform");

    const settings =
      root.querySelector("#ha-settings");

    const settingsToggle =
      root.querySelector("#ha-settings-toggle");

    const volume =
      root.querySelector("#ha-volume");

    const volumeValue =
      root.querySelector("#ha-volume-value");

    const ambient =
      root.querySelector("#ha-ambient");

    const navigation =
      root.querySelector("#ha-navigation");

    const effects =
      root.querySelector("#ha-effects");

    const message =
      root.querySelector("#ha-message");

    const status =
      root.querySelector("#ha-status");

    let collapsed = true;

    let settingsOpen = false;

    let starting = false;

    /* ==================================================
       LIGHTWEIGHT DECORATIVE WAVEFORM
       ================================================== */

    for (let i = 0; i < 30; i++) {

      const bar =
        document.createElement("span");

      const height =

        4 +

        Math.abs(

          Math.sin(i * 0.37) *

          Math.cos(i * 0.11)

        ) * 26;

      bar.style.setProperty(

        "--ha-height",

        height + "px"

      );

      bar.style.setProperty(

        "--ha-speed",

        (0.8 + (i % 7) * 0.14) + "s"

      );

      bar.style.setProperty(

        "--ha-delay",

        -(i * 0.09) + "s"

      );

      waveform.appendChild(bar);

    }

    /* ==================================================
       AUDIO STATE SYNCHRONIZATION
       ================================================== */

    function updateMuteButton(button, state) {

      let label;

      if (state.muted) {

        button.innerHTML = mutedIcon;

        label = "Unmute website audio";

      } else if (state.awaitingInteraction) {

        button.innerHTML = waitingIcon;

        label = "Start website audio";

      } else {

        button.innerHTML = speakerIcon;

        label = "Mute website audio";

      }

      button.setAttribute(

        "aria-label",

        label

      );

      button.title = label;

      button.classList.toggle(

        "ha-active",

        state.enabled && !state.muted

      );

      button.classList.toggle(

        "ha-muted",

        state.muted

      );

      button.disabled = starting;

    }

    function updateInterface() {

      const state = audio.getState();

      updateMuteButton(mute, state);

      updateMuteButton(edgeMute, state);

      waveform.classList.toggle(

        "ha-playing",

        Boolean(state.musicPlaying) &&

        !collapsed &&

        !document.hidden

      );

      volume.value =

        Math.round(state.volume * 100);

      volumeValue.textContent =

        volume.value + "%";

      ambient.checked =

        state.ambientEnabled;

      navigation.checked =

        state.navigationEnabled;

      effects.checked =

        state.interactionEnabled;

      if (starting) {

        message.textContent =

          "Starting audio...";

      } else if (state.muted) {

        message.textContent =

          "Website audio muted.";

      } else if (state.awaitingInteraction) {

        message.textContent =

          "Audio activates after interaction.";

      } else if (state.volume === 0) {

        message.textContent =

          "Master volume is zero.";

      } else if (state.musicPlaying) {

        message.textContent =

          "Harmonic Sanctuary is playing.";

      } else if (state.enabled) {

        message.textContent =

          "Audio enabled. Individual sound settings apply.";

      } else {

        message.textContent =

          "Audio is currently suspended.";

      }

    }

    /* ==================================================
       EXPAND / COLLAPSE SETTINGS
       ================================================== */

    function setSettingsOpen(open) {

      settingsOpen = Boolean(open);

      settings.classList.toggle(

        "ha-expanded",

        settingsOpen

      );

      settingsToggle.setAttribute(

        "aria-expanded",

        String(settingsOpen)

      );

      settings.setAttribute(

        "aria-hidden",

        String(!settingsOpen)

      );

      settings.inert = !settingsOpen;

    }

    settingsToggle.addEventListener(

      "click",

      function () {

        setSettingsOpen(!settingsOpen);

        audio.interaction();

      }

    );

    /* ==================================================
       EXPAND / HIDE AUDIO RIBBON

       Does not change sound playback.
       ================================================== */

    function setCollapsed(value, restoreFocus = true) {

      collapsed = Boolean(value);

      if (collapsed) {

        setSettingsOpen(false);

      }

      root.classList.toggle(

        "ha-collapsed",

        collapsed

      );

      shell.inert = collapsed;

      shell.setAttribute(

        "aria-hidden",

        String(collapsed)

      );

      edge.inert = !collapsed;

      edge.setAttribute(

        "aria-hidden",

        String(!collapsed)

      );

      expand.setAttribute(

        "aria-expanded",

        String(!collapsed)

      );

      updateInterface();

      if (restoreFocus) {

        const target = collapsed

          ? expand

          : collapse;

        target.focus({

          preventScroll: true

        });

      }

    }

    expand.addEventListener(

      "click",

      function () {

        setCollapsed(false);

        audio.interaction();

      }

    );

    collapse.addEventListener(

      "click",

      function () {

        setCollapsed(true);

        audio.interaction();

      }

    );

    /* ==================================================
       MASTER SOUND CONTROL
       ================================================== */

    async function toggleMute() {

      if (starting) return;

      const state = audio.getState();

      if (state.enabled && !state.muted) {

        audio.disable();

        status.textContent =

          "Website audio muted.";

        updateInterface();

        return;

      }

      starting = true;

      updateInterface();

      try {

        const success = await audio.enable();

        status.textContent = success

          ? "Website audio enabled."

          : "Audio could not start.";

      } catch (error) {

        status.textContent =

          "Audio unavailable in this browser.";

      } finally {

        starting = false;

        updateInterface();

      }

    }

    mute.addEventListener(

      "click",

      toggleMute

    );

    edgeMute.addEventListener(

      "click",

      toggleMute

    );

    /* ==================================================
       INDEPENDENT SOUND PREFERENCES
       ================================================== */

    volume.addEventListener(

      "input",

      function () {

        audio.setVolume(

          Number(volume.value) / 100

        );

        updateInterface();

      }

    );

    ambient.addEventListener(

      "change",

      function () {

        audio.setAmbient(ambient.checked);

        audio.interaction();

        updateInterface();

      }

    );

    navigation.addEventListener(

      "change",

      function () {

        audio.setNavigation(navigation.checked);

        audio.interaction();

        updateInterface();

      }

    );

    effects.addEventListener(

      "change",

      function () {

        audio.setInteraction(effects.checked);

        if (effects.checked) {

          audio.confirmation();

        }

        updateInterface();

      }

    );

    /* ==================================================
       WEBSITE INTERACTION SOUNDS

       The engine handles the first interaction.
       This listener handles subsequent interactions.
       ================================================== */

    document.addEventListener(

      "click",

      function (event) {

        if (!event.isTrusted) return;

        if (!audio.getState().enabled) return;

        if (!(event.target instanceof Element)) {

          return;

        }

        if (root.contains(event.target)) return;

        const link =

          event.target.closest("a[href]");

        if (link) {

          audio.navigation();

          return;

        }

        const button = event.target.closest(

          "button, input[type='button'], input[type='submit'], [role='button']"

        );

        if (

          button &&

          !button.disabled &&

          button.getAttribute("aria-disabled") !== "true"

        ) {

          audio.interaction();

        }

      }

    );

    /* ==================================================
       KEYBOARD ACCESSIBILITY
       ================================================== */

    root.addEventListener(

      "keydown",

      function (event) {

        if (event.key !== "Escape") return;

        if (settingsOpen) {

          setSettingsOpen(false);

          settingsToggle.focus();

        } else if (!collapsed) {

          setCollapsed(true);

        }

      }

    );

    /* ==================================================
       REAL-TIME AUDIO STATE EVENTS

       Synchronizes automatic activation,
       mute preferences and visibility changes.
       ================================================== */

    window.addEventListener(

      "halo-audio-statechange",

      updateInterface

    );

    document.addEventListener(

      "visibilitychange",

      updateInterface

    );

    window.addEventListener(

      "pageshow",

      updateInterface

    );

    /* ==================================================
       DEFAULT WEBSITE EXPERIENCE

       Ribbon: HIDDEN
       Settings: COLLAPSED
       Music: ENGINE PREFERENCE
       Volume: ENGINE PREFERENCE
       ================================================== */

    setSettingsOpen(false);

    setCollapsed(true, false);

    updateInterface();

  }

  /* ==================================================
     INITIALIZATION
     ================================================== */

  if (document.readyState === "loading") {

    document.addEventListener(

      "DOMContentLoaded",

      initializeAudioInterface,

      { once: true }

    );

  } else {

    initializeAudioInterface();

  }

})();
