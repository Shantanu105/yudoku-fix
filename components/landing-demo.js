// The landing page player simulates a lesson locally.
export function setupLanding(root) {
  const controller = new AbortController();
  function listen(target, event, handler, options) {
    target.addEventListener(event, handler, { ...options, signal: controller.signal });
  }
  /* ---------- Sticky navbar subtle border on scroll ---------- */
  const navbar = root.querySelector("#navbar");
  const onScroll = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  listen(window, "scroll", onScroll, { passive: true });

  /* ---------- Toast helper ---------- */
  const toastEl = root.querySelector("#toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  const avatarTrigger = root.querySelector("#avatar-trigger");
  const profileDropdown = root.querySelector("#profile-dropdown");

  function closeDropdown() {
    profileDropdown.hidden = true;
    avatarTrigger.setAttribute("aria-expanded", "false");
  }

  function toggleDropdown() {
    const isOpen = !profileDropdown.hidden;
    profileDropdown.hidden = isOpen;
    avatarTrigger.setAttribute("aria-expanded", String(!isOpen));
  }

  listen(avatarTrigger, "click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  listen(document, "click", (e) => {
    if (!profileDropdown.hidden && !profileDropdown.contains(e.target)) {
      closeDropdown();
    }
  });

  listen(document, "keydown", (e) => {
    if (e.key === "Escape" && !profileDropdown.hidden) {
      closeDropdown();
      avatarTrigger.focus();
    }
  });


  const mockupParams = new URLSearchParams(window.location.search);
  const windowShell = root.querySelector("#window-shell");
  if (windowShell && mockupParams.get("mockup") === "mono") {
    windowShell.setAttribute("data-mockup-theme", "mono");
  }

  /* ---------- Interactive Product Mockup ---------- */
  const chapters = [
    {
      title: "Chapter 1: Fundamentals",
      subtitle: "Components, JSX, props & mental model",
      slug: "fundamentals",
      durationSec: 12 * 60 + 40,
      elapsedSec: 12 * 60 + 40,
      completed: true,
    },
    {
      title: "Chapter 2: Advanced Hooks",
      subtitle: "useCallback, useMemo & custom hook patterns",
      slug: "advanced-hooks",
      durationSec: 45 * 60,
      elapsedSec: 14 * 60 + 20,
      completed: false,
    },
    {
      title: "Chapter 3: State Management",
      subtitle: "Context, reducers & predictable data flow",
      slug: "state-management",
      durationSec: 28 * 60 + 15,
      elapsedSec: 0,
      completed: false,
    },
  ];

  const speeds = [1, 1.25, 1.5, 2];
  let activeIndex = 1;
  let isPlaying = false;
  let speedIndex = 0;
  let isMuted = false;
  let playTimer = null;

  const chapterButtons = Array.from(root.querySelectorAll(".chapter-item"));
  const progressText = root.querySelector("#progress-text");
  const progressPct = root.querySelector("#progress-pct");
  const progressFill = root.querySelector("#progress-fill");
  const progressBarWrap = root.querySelector("#progress-bar-wrap");
  const stageChip = root.querySelector("#stage-chip");
  const urlPath = root.querySelector("#mockup-url-path");
  const lessonTitle = root.querySelector("#lesson-title");
  const lessonSub = root.querySelector("#lesson-sub");
  const playerTime = root.querySelector("#player-time");
  const scrubber = root.querySelector("#scrubber");
  const scrubberFill = root.querySelector("#scrubber-fill");
  const scrubberThumb = root.querySelector("#scrubber-thumb");
  const videoStage = root.querySelector("#video-stage");
  const playCenterBtn = root.querySelector("#play-center-btn");
  const ctrlPlayBtn = root.querySelector("#ctrl-play-btn");
  const speedBtn = root.querySelector("#speed-btn");
  const muteBtn = root.querySelector("#mute-btn");
  const completeBtn = root.querySelector("#complete-btn");
  const completeBtnLabel = root.querySelector("#complete-btn-label");
  const prevBtn = root.querySelector("#prev-btn");
  const nextBtn = root.querySelector("#next-btn");

  function fmtTime(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function renderProgress() {
    const done = chapters.filter((c) => c.completed).length;
    const pct = Math.round((done / chapters.length) * 100);
    progressText.textContent = `${done} of ${chapters.length} completed`;
    progressPct.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    progressBarWrap.setAttribute("aria-valuenow", String(pct));
  }

  function renderPlayState() {
    videoStage.classList.toggle("is-playing", isPlaying);
    root.querySelectorAll(".icon-play").forEach((el) => {
      el.style.display = isPlaying ? "none" : "";
    });
    root.querySelectorAll(".icon-pause").forEach((el) => {
      el.style.display = isPlaying ? "" : "none";
    });
    playCenterBtn.setAttribute("aria-label", isPlaying ? "Pause lesson" : "Play lesson");
  }

  function renderTime() {
    const ch = chapters[activeIndex];
    const pct = ch.durationSec > 0 ? Math.min(100, (ch.elapsedSec / ch.durationSec) * 100) : 0;
    playerTime.textContent = `${fmtTime(ch.elapsedSec)} / ${fmtTime(ch.durationSec)}`;
    scrubberFill.style.width = `${pct}%`;
    scrubberThumb.style.left = `${pct}%`;
    scrubber.setAttribute("aria-valuenow", String(Math.round(pct)));
  }

  function renderAll() {
    const ch = chapters[activeIndex];
    chapterButtons.forEach((btn, i) => {
      btn.classList.toggle("is-active", i === activeIndex);
      btn.classList.toggle("is-complete", chapters[i].completed);
      btn.setAttribute("aria-selected", String(i === activeIndex));
    });

    stageChip.textContent = `Chapter ${activeIndex + 1} of ${chapters.length}`;
    urlPath.textContent = `/home/course/react-mastery/${ch.slug}`;
    lessonTitle.textContent = ch.title;
    lessonSub.textContent = ch.subtitle;

    completeBtn.classList.toggle("is-done", ch.completed);
    completeBtnLabel.textContent = ch.completed ? "Completed" : "Mark complete";

    prevBtn.disabled = activeIndex === 0;
    nextBtn.disabled = activeIndex === chapters.length - 1;

    renderProgress();
    renderTime();
    renderPlayState();
  }

  function stopPlayback() {
    isPlaying = false;
    clearInterval(playTimer);
    playTimer = null;
    renderPlayState();
  }

  function togglePlayback() {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    const ch = chapters[activeIndex];
    if (ch.elapsedSec >= ch.durationSec) {
      ch.elapsedSec = 0;
    }
    isPlaying = true;
    renderPlayState();
    playTimer = setInterval(() => {
      const current = chapters[activeIndex];
      current.elapsedSec = Math.min(current.durationSec, current.elapsedSec + speeds[speedIndex]);
      renderTime();
      if (current.elapsedSec >= current.durationSec) {
        current.completed = true;
        stopPlayback();
        renderAll();
      }
    }, 1000);
  }

  chapterButtons.forEach((btn) => {
    listen(btn, "click", () => {
      const idx = Number(btn.dataset.index);
      if (idx === activeIndex) return;
      stopPlayback();
      activeIndex = idx;
      renderAll();
    });
  });

  listen(playCenterBtn, "click", togglePlayback);
  listen(ctrlPlayBtn, "click", togglePlayback);

  listen(speedBtn, "click", () => {
    speedIndex = (speedIndex + 1) % speeds.length;
    speedBtn.textContent = `${speeds[speedIndex]}x`;
  });

  listen(muteBtn, "click", () => {
    isMuted = !isMuted;
    muteBtn.querySelector(".icon-vol").style.display = isMuted ? "none" : "";
    muteBtn.querySelector(".icon-muted").style.display = isMuted ? "" : "none";
    muteBtn.setAttribute("aria-label", isMuted ? "Unmute" : "Toggle mute");
  });

  listen(completeBtn, "click", () => {
    const ch = chapters[activeIndex];
    ch.completed = !ch.completed;
    if (ch.completed) {
      ch.elapsedSec = ch.durationSec;
      stopPlayback();
    }
    renderAll();
  });

  listen(prevBtn, "click", () => {
    if (activeIndex > 0) {
      stopPlayback();
      activeIndex -= 1;
      renderAll();
    }
  });

  listen(nextBtn, "click", () => {
    if (activeIndex < chapters.length - 1) {
      stopPlayback();
      activeIndex += 1;
      renderAll();
    }
  });

  listen(scrubber, "click", (e) => {
    const rect = scrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    chapters[activeIndex].elapsedSec = ratio * chapters[activeIndex].durationSec;
    renderTime();
  });

  listen(scrubber, "keydown", (e) => {
    const ch = chapters[activeIndex];
    if (e.key === "ArrowRight") {
      e.preventDefault();
      ch.elapsedSec = Math.min(ch.durationSec, ch.elapsedSec + 15);
      renderTime();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      ch.elapsedSec = Math.max(0, ch.elapsedSec - 15);
      renderTime();
    }
  });

  const fullscreenBtn = root.querySelector('.ctrl-btn[aria-label="Fullscreen"]');
  if (fullscreenBtn) {
    listen(fullscreenBtn, "click", () => {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      } else if (videoStage.requestFullscreen) {
        videoStage.requestFullscreen().catch(() => {
          showToast("Fullscreen preview isn't available here.");
        });
      }
    });
  }

  renderAll();

  /* ---------- Accessible FAQ Accordion (single open) ---------- */
  const accordionItems = Array.from(root.querySelectorAll(".accordion-item"));
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    listen(trigger, "click", () => {
      const willOpen = !item.classList.contains("is-open");
      accordionItems.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".accordion-trigger").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Gentle Scroll Reveal ---------- */
  let io;
  const reveals = root.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
  return () => {
    controller.abort();
    clearInterval(playTimer);
    clearTimeout(toastTimer);
    io?.disconnect();
  };
}
