'use strict';
const video = document.querySelector('#header-video');
const toggle = document.querySelector('.motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

video.muted = true;
video.controls = false;
toggle.hidden = false;

function syncButton() {
  toggle.textContent = video.paused ? 'Play animation' : 'Pause animation';
}

async function playAnimation() {
  try {
    await video.play();
  } catch {
    // Autoplay may be blocked by browser or power-saving settings.
    // The poster and play button remain available.
  }
  syncButton();
}

toggle.addEventListener('click', () => {
  if (video.paused) {
    playAnimation();
  } else {
    video.pause();
  }
});
video.addEventListener('play', syncButton);
video.addEventListener('pause', syncButton);
video.addEventListener('error', () => {
  toggle.hidden = true;
});
reducedMotion.addEventListener('change', event => {
  if (event.matches) video.pause();
});
syncButton();
if (!reducedMotion.matches) playAnimation();
