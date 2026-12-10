
/* ==================================================
   HALOCYBERLIFE™
   HALO AUDIO INTERFACE V1.0

   Self-contained floating audio control panel
   Requires halo-audio.js
   ================================================== */

(function () {

  "use strict";

  function initializeAudioInterface() {

    if (!window.HaloAudio) return;
    if (document.getElementById("halo-audio-root")) return;

    const audio = window.HaloAudio;

    /* INTERFACE STYLES */

    const style = document.createElement("style");

    style.id = "halo-audio-styles";

    style.textContent = `

      #halo-audio-root {
        --ha-cyan: #22d3ee;
        --ha-text: #e2e8f0;
        --ha-muted: #aab3d6;
        --ha-border: rgba(34,211,238,.25);

        position: fixed;
        right: 20px;
        bottom: 85px;
        z-index: 9000;

        font-family: Inter, Arial, sans-serif;
        font-size: 13px;
        color: var(--ha-text);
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
      }

      #halo-audio-root button:focus-visible,
      #halo-audio-root input:focus-visible {
        outline: 2px solid var(--ha-cyan);
        outline-offset: 4px;
      }

      .ha-launcher {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 9px;
        margin-left: auto;
        padding: 13px 17px;

        border: 1px solid var(--ha-cyan);
        border-radius: 40px;

        background: #101624;
        color: var(--ha-cyan);

        box-shadow: 0 0 20px rgba(34,211,238,.12);

        font-weight: 600;
        letter-spacing: .07em;

        transition:
          background .2s ease,
          box-shadow .2s ease;
      }

      .ha-launcher:hover {
        background: #172938;
        box-shadow: 0 0 25px rgba(34,211,238,.25);
      }

      .ha-launcher.ha-active {
        border-color: #34d399;
        color: #6ee7b7;
      }

      .ha-launcher svg {
        width: 20px;
        height: 20px;
      }

      .ha-panel {
        width: 310px;
        max-width: calc(100vw - 30px);
        max-height: calc(100dvh - 155px);
        overflow-y: auto;

        margin-bottom: 12px;
        padding: 20px;

        border: 1px solid var(--ha-border);
        border-radius: 16px;

        background:
          linear-gradient(
            145deg,
            #101624,
            #080d19
          );

        box-shadow:
          0 12px 45px rgba(0,0,0,.4),
          0 0 22px rgba(34,211,238,.07);
      }

      .ha-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
      }

      .ha-title {
        margin: 0;
        color: var(--ha-cyan);
        font-size: 15px;
        font-weight: 600;
        letter-spacing: .12em;
      }

      .ha-subtitle {
        margin: 5px 0 0;
        color: var(--ha-muted);
        font-size: 9px;
        letter-spacing: .12em;
      }

      .ha-close {
        border: 0;
        background: transparent;
        color: var(--ha-muted);
        font-size: 24px !important;
        line-height: 1;
        padding: 5px;
      }

      .ha-waveform {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;

        height: 65px;
        margin: 0 0 20px;

        border-radius: 8px;
        background: rgba(34,211,238,.025);
        overflow: hidden;
      }

      .ha-waveform span {
        width: 3px;
        height: 3px;
        flex: 0 0 3px;
        border-radius: 2px;
        background: #52647c;
      }

      .ha-waveform.ha-playing span {
        height: var(--ha-height);
        background: var(--ha-cyan);

        animation:
          haloAudioPulse
          var(--ha-speed)
          ease-in-out
          infinite alternate;

        animation-delay: var(--ha-delay);
      }

      .ha-waveform.ha-playing span:nth-child(4n) {
        background: #a78bfa;
      }

      @keyframes haloAudioPulse {
        from {
          transform: scaleY(.35);
          opacity: .55;
        }
        to {
          transform: scaleY(1);
          opacity: 1;
        }
      }

      .ha-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 16px;
      }

      .ha-label {
        color: var(--ha-muted);
        font-size: 12px;
      }

      .ha-power {
        padding: 8px 12px;
        border: 1px solid var(--ha-border);
        border-radius: 7px;

        background: rgba(255,255,255,.035);
        color: var(--ha-muted);

        font-size: 10px !important;
        font-weight: 600 !important;
        letter-spacing: .08em;
      }

      .ha-power.ha-active {
        border-color: #34d399;
        color: #6ee7b7;
        background: rgba(52,211,153,.08);
      }

      .ha-power:disabled {
        opacity: .5;
        cursor: wait;
      }

      .ha-volume-value {
        color: var(--ha-cyan);
        font-weight: 600;
      }

      .ha-volume {
        display: block;
        width: 100%;
        margin: 0 0 20px;
        accent-color: var(--ha-cyan);
        cursor: pointer;
      }

      .ha-divider {
        border: 0;
        border-top: 1px solid rgba(255,255,255,.09);
        margin: 15px 0;
      }

      .ha-option {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 13px 0;
        color: var(--ha-text);
        cursor: pointer;
      }

      .ha-option input {
        width: 16px;
        height: 16px;
        margin: 0;
        accent-color: var(--ha-cyan);
      }

      .ha-message {
        min-height: 16px;
        color: var(--ha-muted);
        font-size: 11px;
        line-height: 1.6;
      }

      .ha-footer {
        margin-top: 15px;
        text-align: center;
        color: #8395a3;
        font-size: 9px;
        line-height: 1.7;
        letter-spacing: .08em;
      }

      @media (max-width: 600px) {

        #halo-audio-root {
          right: 12px;
          bottom: 75px;
        }

        .ha-panel {
          width: 290px;
          padding: 17px;
        }

        .ha-launcher {
          padding: 11px 14px;
          font-size: 11px;
        }
      }

      @media (prefers-reduced-motion: reduce) {

        .ha-waveform span {
          animation: none !important;
        }

        .ha-launcher {
          transition: none;
        }
      }

      
      /* ==========================================
         HALO RETRACTABLE AUDIO INTERFACE V1.1
         ========================================== */

      #halo-audio-root {
        right: 0;
        bottom: 110px;
      }

      #halo-audio-root .ha-launcher {

        position: relative;

        min-height: 46px;

        padding: 12px 17px 12px 44px;

        border-radius: 12px 0 0 12px;
        border-right: 0;

        transform: translateX(calc(100% - 36px));

        transition:
          transform .4s cubic-bezier(.22,1,.36,1),
          background .25s ease,
          box-shadow .25s ease;

        will-change: transform;
      }

      /* Persistent edge handle */

      #halo-audio-root .ha-launcher::before {

        content: "‹";

        position: absolute;

        left: 0;
        top: 0;
        bottom: 0;

        width: 36px;

        display: flex;
        align-items: center;
        justify-content: center;

        font-size: 27px;
        font-weight: 400;

        color: inherit;
      }

      /* Reveal launcher */

      #halo-audio-root .ha-launcher:hover,
      #halo-audio-root .ha-launcher:focus-visible,
      #halo-audio-root .ha-launcher[aria-expanded="true"] {

        transform: translateX(0);
      }

      /* Open panel */

      #halo-audio-root .ha-panel {

        margin-right: 12px;

        animation: haloPanelSlideIn .35s ease both;
      }

      @keyframes haloPanelSlideIn {

        from {
          opacity: 0;
          transform: translateX(25px);
        }

        to {
          opacity: 1;
          transform: translateX(0);
        }

      }

      /* Touch devices */

      @media (hover: none) {

        #halo-audio-root .ha-launcher {

          min-height: 44px;

          transform: translateX(calc(100% - 44px));

          padding-left: 50px;
        }

        #halo-audio-root .ha-launcher::before {
          width: 44px;
        }

        #halo-audio-root .ha-launcher[aria-expanded="true"] {
          transform: translateX(0);
        }

      }

      @media (max-width: 600px) {

        #halo-audio-root {
          right: 0;
          bottom: 90px;
        }

        #halo-audio-root .ha-panel {

          width: 290px;

          max-width: calc(100vw - 24px);

          max-height: calc(100dvh - 175px);
        }

      }

      /* Accessibility */

      @media (prefers-reduced-motion: reduce) {

        #halo-audio-root .ha-launcher {
          transition: none;
        }

        #halo-audio-root .ha-panel {
          animation: none;
        }

      }

      @media print {

        #halo-audio-root {
          display: none !important;
        }
      }

    `;

    document.head.appendChild(style);

    /* INTERFACE MARKUP */

    const root = document.createElement("div");

    root.id = "halo-audio-root";

    root.innerHTML = `

      <section
        class="ha-panel"
        id="ha-panel"
        aria-labelledby="ha-title"
        hidden>

        <div class="ha-header">

          <div>
            <h2 class="ha-title" id="ha-title">
              HALO AUDIO
            </h2>

            <p class="ha-subtitle">
              SONIC INTERFACE V1.0
            </p>
          </div>

          <button
            type="button"
            class="ha-close"
            id="ha-close"
            aria-label="Close audio controls">
            &times;
          </button>

        </div>

        <div
          class="ha-waveform"
          id="ha-waveform"
          aria-hidden="true">
        </div>

        <div class="ha-row">

          <span class="ha-label">
            Audio system
          </span>

          <button
            type="button"
            class="ha-power"
            id="ha-power"
            aria-label="Enable website audio"
            aria-pressed="false">
            OFFLINE
          </button>

        </div>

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
          value="25" />

        <hr class="ha-divider" />

        <label class="ha-option">

          <input
            type="checkbox"
            id="ha-ambient" />

          Ambient atmosphere

        </label>

        <label class="ha-option">

          <input
            type="checkbox"
            id="ha-navigation" />

          Navigation sounds

        </label>

        <label class="ha-option">

          <input
            type="checkbox"
            id="ha-effects" />

          Interface effects

        </label>

        <hr class="ha-divider" />

        <div
          class="ha-message"
          id="ha-message"
          role="status"
          aria-live="polite">
          Audio is optional and disabled by default.
        </div>

        <div class="ha-footer">
          HALOCYBERLIFE™<br />
          ORIGINAL PROCEDURAL SOUND SYNTHESIS
        </div>

      </section>

      <button
        type="button"
        class="ha-launcher"
        id="ha-launcher"
        aria-label="Open audio controls"
        aria-controls="ha-panel"
        aria-expanded="false">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          aria-hidden="true">

          <path d="M3 10v4
                   M7 6v12
                   M12 3v18
                   M17 6v12
                   M21 10v4" />

        </svg>

        <span>HALO AUDIO</span>

      </button>

    `;

    document.body.appendChild(root);

    /* CONTROL REFERENCES */

    const panel = root.querySelector("#ha-panel");
    const launcher = root.querySelector("#ha-launcher");
    const closeButton = root.querySelector("#ha-close");
    const power = root.querySelector("#ha-power");

    const waveform = root.querySelector("#ha-waveform");

    const volume = root.querySelector("#ha-volume");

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

    /* DECORATIVE WAVEFORM */

    for (let i = 0; i < 40; i++) {

      const bar = document.createElement("span");

      const height =
        8 + Math.abs(
          Math.sin(i * 0.37) *
          Math.cos(i * 0.11)
        ) * 43;

      bar.style.setProperty(
        "--ha-height",
        height + "px"
      );

      bar.style.setProperty(
        "--ha-speed",
        (0.7 + (i % 7) * 0.12) + "s"
      );

      bar.style.setProperty(
        "--ha-delay",
        -(i * 0.08) + "s"
      );

      waveform.appendChild(bar);

    }

    /* SYNCHRONIZE WITH AUDIO ENGINE */

    function updateInterface() {

      const state = audio.getState();

      power.textContent =
        state.enabled ? "ONLINE" : "OFFLINE";

      power.setAttribute(
        "aria-pressed",
        String(state.enabled)
      );

      power.setAttribute(
        "aria-label",
        state.enabled
          ? "Disable website audio"
          : "Enable website audio"
      );

      power.classList.toggle(
        "ha-active",
        state.enabled
      );

      launcher.classList.toggle(
        "ha-active",
        state.enabled
      );

      waveform.classList.toggle(
        "ha-playing",
        state.enabled &&
        state.volume > 0 &&
        !document.hidden
      );

      volume.value =
        Math.round(state.volume * 100);

      volumeValue.textContent =
        volume.value + "%";

      ambient.checked = state.ambientEnabled;

      navigation.checked =
        state.navigationEnabled;

      effects.checked =
        state.interactionEnabled;

    }

    /* OPEN AND CLOSE PANEL */

    function setPanelOpen(open, restoreFocus = false) {

      panel.hidden = !open;

      launcher.setAttribute(
        "aria-expanded",
        String(open)
      );

      launcher.setAttribute(
        "aria-label",
        open
          ? "Close audio controls"
          : "Open audio controls"
      );

      if (open) {
        power.focus();
      } else if (restoreFocus) {
        launcher.focus();
      }

    }

    launcher.addEventListener("click", function () {

      setPanelOpen(panel.hidden);

    });

    closeButton.addEventListener("click", function () {

      setPanelOpen(false, true);

    });

    root.addEventListener("keydown", function (event) {

      if (event.key === "Escape") {
        setPanelOpen(false, true);
      }

    });

    /* AUDIO POWER */

    power.addEventListener("click", async function () {

      if (audio.getState().enabled) {

        audio.disable();

        message.textContent =
          "Audio system disabled.";

      } else {

        power.disabled = true;

        message.textContent =
          "Initializing audio system...";

        try {

          const success = await audio.enable();

          message.textContent = success
            ? "Original HaloCyberLife audio enabled."
            : "Audio could not start in this browser.";

        } catch (error) {

          message.textContent =
            "Audio initialization unavailable.";

        } finally {

          power.disabled = false;

        }

      }

      updateInterface();

    });

    /* VOLUME AND SOUND LAYERS */

    volume.addEventListener("input", function () {

      audio.setVolume(Number(volume.value) / 100);

      updateInterface();

    });

    ambient.addEventListener("change", function () {

      audio.setAmbient(ambient.checked);

      updateInterface();

    });

    navigation.addEventListener("change", function () {

      audio.setNavigation(navigation.checked);

      updateInterface();

    });

    effects.addEventListener("change", function () {

      audio.setInteraction(effects.checked);

      if (effects.checked) {
        audio.confirmation();
      }

      updateInterface();

    });

    /* WEBSITE INTERACTION SOUNDS */

    document.addEventListener("click", function (event) {

      if (!audio.getState().enabled) return;

      if (!(event.target instanceof Element)) return;

      if (root.contains(event.target)) return;

      const link = event.target.closest("a[href]");

      if (link) {

        audio.navigation();
        return;

      }

      const button = event.target.closest("button");

      if (button && !button.disabled) {

        audio.interaction();

      }

    });

    document.addEventListener(
      "visibilitychange",
      updateInterface
    );

    window.addEventListener(
      "pageshow",
      updateInterface
    );

    updateInterface();

  }

  /* START AFTER DOCUMENT IS READY */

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
