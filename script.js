/* ==========================================================================
   Gud Morning Chai — Interactive Recipe Script (Vanilla JS)
   ========================================================================== */

/**
 * VIDEO CONFIGURATION
 * -------------------
 * When your recipe video is ready, set ONE of the options below:
 *   - For a local MP4 file:  src: 'assets/recipe-video.mp4'
 *   - For a YouTube video:   youtubeId: 'YOUR_VIDEO_ID' (e.g. 'dQw4w9WgXcQ')
 * Leave both empty to display the elegant "Coming Soon" placeholder.
 */
const VIDEO_CONFIG = {
  src: '',
  youtubeId: '',
  poster: 'assets/video-poster.jpg',
};

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initCupSelector();
  initBoilTimer();
  initVideoSection();
  initScrollReveal();
});

/* ---------- 1. Footer Year ---------- */
function initCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ---------- 2. Interactive Cup Size Selector ---------- */
function initCupSelector() {
  const cards = Array.from(document.querySelectorAll('.cup-card'));
  const liveStep1 = document.getElementById('liveStep1');
  const liveStep2 = document.getElementById('liveStep2');
  const helperNote = document.getElementById('cupHelperNote');

  if (!cards.length) return;

  function pulsePill(el) {
    if (!el) return;
    el.classList.remove('is-updated');
    // Force reflow so the subtle confirmation transition replays cleanly
    void el.offsetWidth;
    el.classList.add('is-updated');
    window.setTimeout(() => el.classList.remove('is-updated'), 850);
  }

  function selectCard(targetCard) {
    cards.forEach((card) => {
      const isActive = card === targetCard;
      card.classList.toggle('is-selected', isActive);
      card.setAttribute('aria-pressed', String(isActive));
    });

    const size = targetCard.dataset.size;
    const cups = targetCard.dataset.cups;
    const milk = targetCard.dataset.milk;
    const water = targetCard.dataset.water;
    const powder = targetCard.dataset.powder;

    if (liveStep1) {
      liveStep1.textContent = `${milk} milk + ${water} water`;
      pulsePill(liveStep1);
    }

    if (liveStep2) {
      liveStep2.textContent = powder;
      pulsePill(liveStep2);
    }

    if (helperNote) {
      helperNote.innerHTML = `Showing live measurements for <strong>${size} ml (${cups})</strong> in the steps below. Tap any cup size to switch!`;
    }
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => selectCard(card));
  });
}

/* ---------- 3. Optional 1:30 Boil Timer inside Step 3 ---------- */
function initBoilTimer() {
  const DEFAULT_SECONDS = 90; // 1 min 30 sec (right inside 1–2 minutes)
  let remaining = DEFAULT_SECONDS;
  let intervalId = null;

  const toggleBtn = document.getElementById('timerToggleBtn');
  const resetBtn = document.getElementById('timerResetBtn');
  const labelEl = document.getElementById('timerLabel');

  if (!toggleBtn || !resetBtn || !labelEl) return;

  function formatTime(secs) {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }

  function render() {
    if (intervalId) {
      labelEl.textContent = `Boiling: ${formatTime(remaining)}`;
      toggleBtn.classList.add('is-running');
      toggleBtn.classList.remove('is-done');
      toggleBtn.setAttribute('aria-label', 'Pause boil timer');
      resetBtn.hidden = false;
    } else if (remaining === 0) {
      labelEl.textContent = 'Ready to strain!';
      toggleBtn.classList.remove('is-running');
      toggleBtn.classList.add('is-done');
      toggleBtn.setAttribute('aria-label', 'Reset boil timer');
      resetBtn.hidden = false;
    } else if (remaining < DEFAULT_SECONDS) {
      labelEl.textContent = `Paused: ${formatTime(remaining)}`;
      toggleBtn.classList.remove('is-running', 'is-done');
      toggleBtn.setAttribute('aria-label', 'Resume boil timer');
      resetBtn.hidden = false;
    } else {
      labelEl.textContent = `Timer: ${formatTime(DEFAULT_SECONDS)}`;
      toggleBtn.classList.remove('is-running', 'is-done');
      toggleBtn.setAttribute('aria-label', 'Start 1 minute 30 second boil timer');
      resetBtn.hidden = true;
    }
  }

  function stopTimer() {
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function resetTimer() {
    stopTimer();
    remaining = DEFAULT_SECONDS;
    render();
  }

  toggleBtn.addEventListener('click', () => {
    if (remaining === 0) {
      resetTimer();
      return;
    }

    if (intervalId) {
      stopTimer();
      render();
      return;
    }

    intervalId = window.setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (remaining === 0) {
        stopTimer();
        showToast('☕ Your Gud Morning Chai is ready! Turn off the flame and strain hot.');
      }
      render();
    }, 1000);

    render();
  });

  resetBtn.addEventListener('click', resetTimer);
  render();
}

/* ---------- 4. Video Section (Ready for Future Recipe Video) ---------- */
function initVideoSection() {
  const slot = document.getElementById('videoSlot');
  const playBtn = document.getElementById('videoPlayBtn');
  const feedback = document.getElementById('videoFeedback');

  if (!slot) return;

  // If a YouTube video ID is configured, embed it automatically
  if (VIDEO_CONFIG.youtubeId) {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(VIDEO_CONFIG.youtubeId)}?rel=0`;
    iframe.title = 'Watch How to Make Gud Morning Chai';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.loading = 'lazy';
    slot.replaceChildren(iframe);
    return;
  }

  // If a local MP4 video path is configured, render an HTML5 video player
  if (VIDEO_CONFIG.src) {
    const video = document.createElement('video');
    video.src = VIDEO_CONFIG.src;
    video.poster = VIDEO_CONFIG.poster;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'How to make Gud Morning Chai video tutorial');
    slot.replaceChildren(video);
    return;
  }

  // Otherwise, keep the elegant Coming Soon placeholder interactive
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      const msg = 'Our step-by-step recipe video is brewing! Check back soon.';
      if (feedback) {
        feedback.textContent = msg;
      }
      showToast(msg);
    });
  }
}

/* ---------- 5. Smooth Scroll Reveal ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------- Toast Helper ---------- */
let toastTimeout = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-open');

  if (toastTimeout) {
    window.clearTimeout(toastTimeout);
  }
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove('is-open');
  }, 3400);
}
