"use strict";

const canvas = document.getElementById("text-preview");
const context = canvas.getContext("2d");
if (!context) {
  throw new Error("This browser does not support the canvas preview.");
}

const controls = {
  text: document.getElementById("custom-text"),
  style: document.getElementById("animation-style"),
  speed: document.getElementById("animation-speed"),
  color: document.getElementById("text-color"),
  fontSize: document.getElementById("font-size"),
  playPause: document.getElementById("play-pause"),
  reset: document.getElementById("reset-settings"),
  speedValue: document.getElementById("speed-value"),
  colorValue: document.getElementById("color-value"),
  fontSizeValue: document.getElementById("font-size-value"),
  playbackStatus: document.getElementById("playback-status")
};

const defaults = {
  text: "Eyasu",
  style: "slide",
  speed: 1,
  color: "#ffff00",
  fontSize: 20
};
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const state = {
  ...defaults,
  playing: !reducedMotion.matches,
  elapsed: 0,
  previousFrame: null
};

function updateTextAlternative() {
  canvas.setAttribute(
    "aria-label",
    state.text ? `Animated text preview: ${state.text}` : "Animated text preview, empty"
  );
  canvas.textContent = state.text ? `Animated text preview: ${state.text}` : "Animated text preview, empty";
}

function updatePlayControl() {
  controls.playPause.textContent = state.playing ? "Pause" : "Play";
  controls.playPause.setAttribute("aria-label", state.playing ? "Pause animation" : "Play animation");
  controls.playPause.setAttribute("aria-pressed", String(state.playing));
  controls.playbackStatus.textContent = state.playing ? "Animation is playing." : "Animation is paused.";
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
  canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  draw();
}

function draw() {
  const bounds = canvas.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  const baseline = height / 2 + state.fontSize * 0.35;

  context.clearRect(0, 0, width, height);
  context.font = `${state.fontSize}px Arial, sans-serif`;
  context.textBaseline = "alphabetic";
  context.fillStyle = state.color;
  context.globalAlpha = 1;
  const textWidth = context.measureText(state.text).width;

  if (!state.text) {
    return;
  }

  context.save();
  switch (state.style) {
    case "bounce": {
      const maxX = Math.max(0, width - textWidth);
      const distance = (state.elapsed * 0.3 * state.speed) % Math.max(1, maxX * 2);
      const x = distance <= maxX ? distance : maxX * 2 - distance;
      context.fillText(state.text, x, baseline);
      break;
    }
    case "fade": {
      const phase = (state.elapsed * state.speed * Math.PI * 2) / 2400;
      context.globalAlpha = 0.15 + 0.85 * ((1 + Math.sin(phase)) / 2);
      context.fillText(state.text, (width - textWidth) / 2, baseline);
      break;
    }
    case "rotate": {
      const phase = (state.elapsed * state.speed * Math.PI * 2) / 4000;
      context.translate(width / 2, height / 2);
      context.rotate(phase);
      context.fillText(state.text, -textWidth / 2, state.fontSize * 0.35);
      break;
    }
    case "slide":
    default: {
      const travelWidth = width + textWidth;
      const distance = (state.elapsed * 0.3 * state.speed + textWidth + 10) % Math.max(1, travelWidth);
      context.fillText(state.text, -textWidth + distance, baseline);
      break;
    }
  }
  context.restore();
}

function animate(timestamp) {
  if (state.playing && state.previousFrame !== null) {
    state.elapsed += Math.min(timestamp - state.previousFrame, 100);
  }
  state.previousFrame = timestamp;
  draw();
  window.requestAnimationFrame(animate);
}

controls.text.addEventListener("input", () => {
  state.text = controls.text.value;
  updateTextAlternative();
  draw();
});

controls.style.addEventListener("change", () => {
  state.style = controls.style.value;
  draw();
});

controls.speed.addEventListener("input", () => {
  state.speed = Number(controls.speed.value);
  const speedLabel = Number.isInteger(state.speed) ? state.speed.toFixed(1) : String(state.speed);
  controls.speedValue.value = `${speedLabel}x`;
});

controls.color.addEventListener("input", () => {
  state.color = controls.color.value;
  controls.colorValue.value = state.color.toUpperCase();
  draw();
});

controls.fontSize.addEventListener("input", () => {
  state.fontSize = Number(controls.fontSize.value);
  controls.fontSizeValue.value = `${state.fontSize}px`;
  draw();
});

controls.playPause.addEventListener("click", () => {
  state.playing = !state.playing;
  state.previousFrame = null;
  updatePlayControl();
});

controls.reset.addEventListener("click", () => {
  Object.assign(state, defaults, {
    playing: !reducedMotion.matches,
    elapsed: 0,
    previousFrame: null
  });
  controls.text.value = defaults.text;
  controls.style.value = defaults.style;
  controls.speed.value = String(defaults.speed);
  controls.color.value = defaults.color;
  controls.fontSize.value = String(defaults.fontSize);
  controls.speedValue.value = "1.0x";
  controls.colorValue.value = defaults.color.toUpperCase();
  controls.fontSizeValue.value = `${defaults.fontSize}px`;
  updateTextAlternative();
  updatePlayControl();
  draw();
});

window.addEventListener("resize", resizeCanvas);
updateTextAlternative();
updatePlayControl();
resizeCanvas();
window.requestAnimationFrame(animate);
