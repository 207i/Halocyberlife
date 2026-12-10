
/* ==================================================
   HALOCYBERLIFE™
   HALO ADAPTIVE SONIC INTERFACE V2.1

   Default compact waveform
   Independent expandable settings
   Retractable edge-mounted interface

   Requires: halo-audio.js
   ================================================== */

(function () {

  "use strict";

  function initializeAudioInterface() {

    if (!window.HaloAudio) return;
    if (document.getElementById("halo-audio-root")) return;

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
        --ha-border: rgba(34,211,238,.28);

        position: fixed;

        right: 0;
        bottom: 85px;

        width: 290px;
        max-width: calc(100vw - 16px);

        z-index: 9000;

        font-family: Inter, Arial, sans-serif;
        font-size: 12px;

        color: var(--ha-text);

        overflow: hidden;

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

        color: var(--ha-cyan);

      }

      #halo-audio-root button:focus-visible,
      #halo-audio-root input:focus-visible {

        outline: 2px solid var(--ha-cyan);
        outline-offset: -3px;

      }

      /* COMPACT AUDIO SHELL */

      #halo-audio-root .ha-shell {

        display: flex;
        flex-direction: column;

        width: 290px;
        max-width: calc(100vw - 16px);

        max-height: calc(100vh - 220px);
        max-height: calc(100dvh - 220px);

        padding: 14px;

        border: 1px solid var(--ha-border);
        border-right: 0;

        border-radius: 14px 0 0 14px;

        background:
          linear-gradient(
            145deg,
            rgba(16,22,36,.98),
            rgba(8,13,25,.98)
          );

        box-shadow:
          0 0 22px rgba(34,211,238,.08);

        overflow: hidden;

        transform: translateX(0);

        transition:
          transform .35s cubic-bezier(.22,1,.36,1),
          opacity .25s ease;

      }

      /* INTERFACE HEADER */

      #halo-audio-root .ha-header {

        display: flex;
        align-items: center;
        justify-content: space-between;

        gap: 10px;

        flex-shrink: 0;

      }

      #halo-audio-root .ha-brand {

        margin: 0;

        color: var(--ha-cyan);

        font-size: 9px;
        font-weight: 600;

        letter-spacing: .14em;

      }

      #halo-audio-root .ha-title {

        margin: 5px 0 0;

        font-size: 13px;
        font-weight: 600;

        line-height: 1.4;

        color: var(--ha-text);

      }

      #halo-audio-root .ha-icon-button {

        display: inline-flex;
        align-items: center;
        justify-content: center;

        flex-shrink: 0;

        width: 34px;
        height: 34px;

        padding: 6px;

        border: 0;
        border-radius: 6px;

        background: transparent;

      }

      #halo-audio-root .ha-icon-button:hover {

        background: rgba(34,211,238,.08);

      }

      #halo-audio-root svg {

        width: 18px;
        height: 18px;

        fill: none;
        stroke: currentColor;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;

      }

      /* INDEPENDENT WAVEFORM */

      #halo-audio-root .ha-waveform {

        display: flex;

        align-items: center;
        justify-content: center;

        flex-shrink: 0;

        gap: 3px;

        height: 55px;

        margin: 10px 0 6px;

        border-radius: 7px;

        background: rgba(34,211,238,.025);

        overflow: hidden;

      }

      #halo-audio-root .ha-waveform span {

        display: block;

        width: 3px;
        height: 3px;

        flex: 0 0 3px;

        border-radius: 2px;

        background: #52647c;

      }

      #halo-audio-root .ha-waveform.ha-playing span {

        height: var(--ha-height);

        background: var(--ha-cyan);

        animation:
          haloSanctuaryPulse
          var(--ha-speed)
          ease-in-out
          infinite alternate;

        animation-delay: var(--ha-delay);

      }

      #halo-audio-root
      .ha-waveform.ha-playing span:nth-child(4n) {

        background: #a78bfa;

      }

      @keyframes haloSanctuaryPulse {

        from {
          transform: scaleY(.25);
          opacity: .5;
        }

        to {
          transform: scaleY(1);
          opacity: 1;
        }

      }

      /* PLAYBACK CONTROLS */

      #halo-audio-root .ha-controls {

        display: flex;
        align-items: center;
        justify-content: space-between;

        flex-shrink: 0;

        gap: 8px;

      }

      #halo-audio-root .ha-play {

        display: inline-flex;
        align-items: center;
        justify-content: center;

        gap: 7px;

        min-height: 36px;

        padding: 7px 12px;

        border: 1px solid var(--ha-border);
        border-radius: 7px;

        background: rgba(34,211,238,.035);

        font-weight: 600;

      }

      #halo-audio-root .ha-play.ha-active {

        color: var(--ha-green);

        border-color: rgba(52,211,153,.45);

        background: rgba(52,211,153,.06);

      }

      #halo-audio-root .ha-play:disabled {

        opacity: .5;
        cursor: wait;

      }

      #halo-audio-root .ha-settings-toggle {

        display: inline-flex;
        align-items: center;

        gap: 7px;

        min-height: 36px;

        padding: 7px 8px;

        border: 0;
        border-radius: 6px;

        background: transparent;

        color: var(--ha-muted);

      }

      #halo-audio-root .ha-settings-toggle:hover {

        color: var(--ha-cyan);

        background: rgba(34,211,238,.05);

      }

      #halo-audio-root .ha-settings-arrow {

        transition: transform .25s ease;

      }

      #halo-audio-root
      .ha-settings-toggle[aria-expanded="true"]
      .ha-settings-arrow {

        transform: rotate(180deg);

      }

      /* SEPARATE SETTINGS DRAWER */

      #halo-audio-root .ha-settings {

        display: grid;

        grid-template-rows: 0fr;

        min-height: 0;

        opacity: 0;

        overflow: hidden;

        transition:
          grid-template-rows .3s ease,
          opacity .25s ease;

      }

      #halo-audio-root .ha-settings.ha-expanded {

        grid-template-rows: 1fr;

        opacity: 1;

      }

      #halo-audio-root .ha-settings-inner {

        min-height: 0;

        overflow: auto;

        scrollbar-width: thin;

        scrollbar-color:
          #284653
          transparent;

      }

      #halo-audio-root .ha-settings-content {

        margin-top: 14px;

        padding-top: 14px;

        border-top:
          1px solid rgba(255,255,255,.08);

      }

      #halo-audio-root .ha-row {

        display: flex;
        align-items: center;
        justify-content: space-between;

        gap: 12px;

        margin-bottom: 10px;

      }

      #halo-audio-root .ha-label {

        color: var(--ha-muted);

        font-size: 12px;

      }

      #halo-audio-root .ha-volume-value {

        color: var(--ha-cyan);

        font-weight: 600;

      }

      #halo-audio-root .ha-volume {

        display: block;

        width: 100%;

        margin: 0 0 17px;

        accent-color: var(--ha-cyan);

        cursor: pointer;

      }

      #halo-audio-root .ha-option {

        display: flex;
        align-items: center;

        gap: 9px;

        margin: 12px 0;

        color: var(--ha-text);

        cursor: pointer;

      }

      #halo-audio-root .ha-option input {

        width: 15px;
        height: 15px;

        margin: 0;

        accent-color: var(--ha-cyan);

      }

      #halo-audio-root .ha-message {

        flex-shrink: 0;

        color: var(--ha-muted);

        font-size: 10px;

        line-height: 1.5;

        margin-top: 8px;

      }

      #halo-audio-root .ha-footer {

        margin-top: 14px;

        padding-top: 12px;

        border-top:
          1px solid rgba(255,255,255,.07);

        text-align: center;

        color: #8395a3;

        font-size: 8px;

        line-height: 1.8;

        letter-spacing: .08em;

      }

      /* RETRACTABLE EDGE TAB */

      #halo-audio-root .ha-edge-tab {

        position: absolute;

        right: 0;
        bottom: 0;

        display: flex;
        align-items: center;
        justify-content: center;

        flex-direction: column;

        gap: 8px;

        width: 44px;
        height: 78px;

        padding: 8px;

        border: 1px solid var(--ha-border);
        border-right: 0;

        border-radius: 12px 0 0 12px;

        background: #101624;

        color: var(--ha-cyan);

        opacity: 0;

        visibility: hidden;

        pointer-events: none;

        transition:
          opacity .25s ease,
          visibility .25s ease;

      }

      #halo-audio-root.ha-collapsed {

        width: 44px;

      }

      #halo-audio-root.ha-collapsed .ha-shell {

        transform: translateX(100%);

        opacity: 0;

        pointer-events: none;

      }

      #halo-audio-root.ha-collapsed .ha-edge-tab {

        opacity: 1;

        visibility: visible;

        pointer-events: auto;

      }

      #halo-audio-root .ha-edge-tab.ha-active {

        color: var(--ha-green);

        border-color: rgba(52,211,153,.5);

      }

      #halo-audio-root .ha-edge-tab:hover {

        background: #172638;

      }

      /* MOBILE OPTIMIZATION */

      @media (max-width: 600px) {

        #halo-audio-root {

          bottom: calc(
            75px + env(safe-area-inset-bottom, 0px)
          );

          width: 250px;

        }

        #halo-audio-root .ha-shell {

          width: 250px;

          padding: 12px;

        }

        #halo-audio-root .ha-waveform {

          gap: 2px;

          height: 42px;

        }

        #halo-audio-root .ha-waveform span {

          width: 2.5px;

          flex-basis: 2.5px;

        }

        #halo-audio-root.ha-collapsed {

          width: 44px;

        }

      }

      /* SHORT SCREENS */

      @media (max-height: 500px) {

        #halo-audio-root {

          bottom: 15px;

        }

        #halo-audio-root .ha-shell {

          max-height: calc(100vh - 95px);
          max-height: calc(100dvh - 95px);

          overflow-y: auto;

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
       INTERFACE MARKUP
       ================================================== */

    const root = document.createElement("div");

    root.id = "halo-audio-root";

    root.innerHTML = `

      <section
        class="ha-shell"
        id="ha-shell"
        aria-labelledby="ha-title">

        <div class="ha-header">

          <div>

            <p class="ha-brand">
              HALOCYBERLIFE™ AUDIO
            </p>

            <h2 class="ha-title" id="ha-title">
              Harmonic Sanctuary
            </h2>

          </div>

          <button
            type="button"
            class="ha-icon-button"
            id="ha-collapse"
            aria-label="Collapse audio to page edge"
            title="Hide audio visualizer">

            <svg viewBox="0 0 24 24"
              aria-hidden="true">

              <path d="m9 6 6 6-6 6"/>

            </svg>

          </button>

        </div>

        <!-- ALWAYS AVAILABLE COMPACT VISUALIZER -->

        <div
          class="ha-waveform"
          id="ha-waveform"
          aria-hidden="true"
          title="Decorative sound animation">
        </div>

        <!-- MAIN AUDIO CONTROLS -->

        <div class="ha-controls">

          <button
            type="button"
            class="ha-play"
            id="ha-play"
            aria-pressed="false"
            aria-label="Enable website audio">

            <svg viewBox="0 0 24 24"
              aria-hidden="true"
              id="ha-play-icon">

              <path d="m8 5 12 7-12 7z"/>

            </svg>

            <span id="ha-play-text">
              Play
            </span>

          </button>

          <button
            type="button"
            class="ha-settings-toggle"
            id="ha-settings-toggle"
            aria-expanded="false"
            aria-controls="ha-settings">

            <svg viewBox="0 0 24 24"
              aria-hidden="true">

              <path d="M4 7h16M4 12h16M4 17h16"/>
              <circle cx="8" cy="7" r="2"
                fill="#101624"/>
              <circle cx="16" cy="12" r="2"
                fill="#101624"/>
              <circle cx="10" cy="17" r="2"
                fill="#101624"/>

            </svg>

            Settings

            <svg
              class="ha-settings-arrow"
              viewBox="0 0 24 24"
              aria-hidden="true">

              <path d="m6 9 6 6 6-6"/>

            </svg>

          </button>

        </div>

        <!-- INDEPENDENT COLLAPSIBLE SETTINGS -->

        <div
          class="ha-settings"
          id="ha-settings"
          aria-hidden="true"
          inert>

          <div class="ha-settings-inner">

            <div class="ha-settings-content">

              <div class="ha-row">

                <label
                  class="ha-label"
                  for="ha-volume">

                  Master volume

                </label>

                <span
                  class="ha-volume-value"
                  id="ha-volume-value">

                  25%

                </span>

              </div>

              <input
                type="range"
                class="ha-volume"
                id="ha-volume"
                min="0"
                max="100"
                step="1"
                value="25"/>

              <label class="ha-option">

                <input
                  type="checkbox"
                  id="ha-ambient"/>

                Ambient atmosphere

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

                Interface effects

              </label>

              <div class="ha-footer">

                HALOCYBERLIFE™<br/>
                ORIGINAL PROCEDURAL MUSIC<br/>
                ADAPTIVE SONIC INTERFACE V2.1

              </div>

            </div>

          </div>

        </div>

        <div
          class="ha-message"
          id="ha-message"
          role="status"
          aria-live="polite">

          Press Play to enable sound.

        </div>

      </section>

      <!-- PERSISTENT EDGE HANDLE -->

      <button
        type="button"
        class="ha-edge-tab"
        id="ha-edge-tab"
        aria-label="Restore audio visualizer"
        aria-controls="ha-shell"
        aria-expanded="true"
        title="Open Halo Audio"
        tabindex="-1">

        <svg viewBox="0 0 24 24"
          aria-hidden="true">

          <path d="m15 6-6 6 6 6"/>

        </svg>

        <svg viewBox="0 0 24 24"
          aria-hidden="true">

          <path d="M3 10v4
                   M7 6v12
                   M12 3v18
                   M17 6v12
                   M21 10v4"/>

        </svg>

      </button>

    `;

    document.body.appendChild(root);

    /* ==================================================
       CONTROL REFERENCES
       ================================================== */

    const shell =
      root.querySelector("#ha-shell");

    const collapse =
      root.querySelector("#ha-collapse");

    const edgeTab =
      root.querySelector("#ha-edge-tab");

    const waveform =
      root.querySelector("#ha-waveform");

    const play =
      root.querySelector("#ha-play");

    const playIcon =
      root.querySelector("#ha-play-icon");

    const playText =
      root.querySelector("#ha-play-text");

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

    let collapsed = false;
    let settingsOpen = false;
    let starting = false;

    /* ==================================================
       DECORATIVE WAVEFORM
       ================================================== */

    for (let i = 0; i < 40; i++) {

      const bar = document.createElement("span");

      const height =
        6 + Math.abs(
          Math.sin(i * 0.37) *
          Math.cos(i * 0.11)
        ) * 40;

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
       SYNCHRONIZE AUDIO STATE
       ================================================== */

    function updateInterface() {

      const state = audio.getState();

      playText.textContent =
        state.enabled ? "Stop" : "Play";

      play.setAttribute(
        "aria-pressed",
        String(state.enabled)
      );

      play.setAttribute(
        "aria-label",
        state.enabled
          ? "Disable website audio"
          : "Enable website audio"
      );

      play.classList.toggle(
        "ha-active",
        state.enabled
      );

      edgeTab.classList.toggle(
        "ha-active",
        state.enabled
      );

      playIcon.innerHTML = state.enabled

        ? '<rect x="6" y="6" width="12" height="12" rx="1"/>'

        : '<path d="m8 5 12 7-12 7z"/>';

      waveform.classList.toggle(

        "ha-playing",

        state.enabled &&
        state.ambientEnabled &&
        state.volume > 0 &&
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

    }

    /* ==================================================
       INDEPENDENT SETTINGS DRAWER
       ================================================== */

    function setSettingsOpen(open) {

      settingsOpen = open;

      settings.classList.toggle(
        "ha-expanded",
        open
      );

      settingsToggle.setAttribute(
        "aria-expanded",
        String(open)
      );

      settings.setAttribute(
        "aria-hidden",
        String(!open)
      );

      settings.inert = !open;

    }

    settingsToggle.addEventListener(
      "click",
      function () {

        setSettingsOpen(!settingsOpen);

      }
    );

    /* ==================================================
       COLLAPSE / RESTORE VISUALIZER

       Does not interrupt music.
       ================================================== */

    function setCollapsed(value, restoreFocus = true) {

      collapsed = value;

      if (collapsed) {

        setSettingsOpen(false);

      }

      root.classList.toggle(
        "ha-collapsed",
        collapsed
      );

      edgeTab.tabIndex =
        collapsed ? 0 : -1;

      edgeTab.setAttribute(
        "aria-expanded",
        String(!collapsed)
      );

      shell.inert = collapsed;

      shell.setAttribute(
        "aria-hidden",
        String(collapsed)
      );

      updateInterface();

      if (restoreFocus) {

        if (collapsed) {

          edgeTab.focus({
            preventScroll: true
          });

        } else {

          collapse.focus({
            preventScroll: true
          });

        }

      }

    }

    collapse.addEventListener(
      "click",
      function () {

        setCollapsed(true);

      }
    );

    edgeTab.addEventListener(
      "click",
      function () {

        setCollapsed(false);

      }
    );

    /* ESCAPE KEY SUPPORT */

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
       AUDIO ACTIVATION
       ================================================== */

    play.addEventListener(
      "click",
      async function () {

        if (starting) return;

        if (audio.getState().enabled) {

          audio.disable();

          message.textContent =
            "Audio disabled.";

        } else {

          starting = true;

          play.disabled = true;

          message.textContent =
            "Starting Harmonic Sanctuary...";

          try {

            const success = await audio.enable();

            message.textContent = success

              ? "Harmonic Sanctuary · Audio enabled"

              : "Audio could not start.";

          } catch (error) {

            message.textContent =
              "Audio unavailable in this browser.";

          } finally {

            starting = false;

            play.disabled = false;

          }

        }

        updateInterface();

      }
    );

    /* ==================================================
       VOLUME AND SOUND OPTIONS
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

        updateInterface();

      }
    );

    navigation.addEventListener(
      "change",
      function () {

        audio.setNavigation(navigation.checked);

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
       ================================================== */

    document.addEventListener(
      "click",
      function (event) {

        if (!audio.getState().enabled) return;

        if (!(event.target instanceof Element)) return;

        if (root.contains(event.target)) return;

        const link =
          event.target.closest("a[href]");

        if (link) {

          audio.navigation();

          return;

        }

        const button =
          event.target.closest("button");

        if (button && !button.disabled) {

          audio.interaction();

        }

      }
    );

    /* ==================================================
       PAGE VISIBILITY OPTIMIZATION
       ================================================== */

    document.addEventListener(
      "visibilitychange",
      updateInterface
    );

    window.addEventListener(
      "pageshow",
      updateInterface
    );

    /* ==================================================
       DEFAULT WEBSITE PRESENTATION

       Visualizer: Visible
       Settings: Collapsed
       Sound: Visitor controlled
       ================================================== */

    setSettingsOpen(false);

    setCollapsed(false, false);

    updateInterface();

  }

  /* INITIALIZATION */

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
