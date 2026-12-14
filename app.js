(function () {
  const CONFIG = window.AMIGO_CONFIG;
  if (!CONFIG) return;

  const STORAGE_KEY = "amigo_secreto_layout_v4";

  // State
  let roomEntered = false;
  let editorMode = false;
  let activeClueIndex = -1;
  let tvModalOpen = false;
  let bonkInProgress = false;
  const visitedClues = new Set();

  // Parallax lerp state
  let targetPanX = 0;
  let targetPanY = 0;
  let currentPanX = 0;
  let currentPanY = 0;

  // DOM refs
  const introScreen = document.getElementById("intro-screen");
  const enterRoomBtn = document.getElementById("enter-room-btn");
  const resetIntroBtn = document.getElementById("reset-intro-btn");
  const toggleEditorBtn = document.getElementById("toggle-editor-btn");

  const roomCamera = document.getElementById("room-camera");
  const roomParallax = document.getElementById("room-parallax");
  const roomStage = document.getElementById("room-stage");
  const roomBgImg = document.getElementById("room-bg-img");
  const hotspotsLayer = document.getElementById("hotspots-layer");
  const glassBonkStage = document.getElementById("glass-bonk-stage");
  const bonkImpact = document.getElementById("bonk-impact");
  const treeNoButterflyPatch = document.getElementById("tree-no-butterfly-patch");
  const butterflyFlightStage = document.getElementById("butterfly-flight-stage");
  const mugSpillStage = document.getElementById("mug-spill-stage");

  const customCursor = document.getElementById("custom-cursor");
  const cursorLabel = document.getElementById("cursor-label");

  const progressText = document.getElementById("progress-text");
  const hudDots = document.getElementById("hud-dots");
  const hudHint = document.getElementById("hud-hint");

  // Clue Modal refs
  const clueModal = document.getElementById("clue-modal");
  const closeClueBtn = document.getElementById("close-clue-btn");
  const prevClueBtn = document.getElementById("prev-clue-btn");
  const nextClueBtn = document.getElementById("next-clue-btn");
  const modalBadge = document.getElementById("modal-badge");
  const modalQuestion = document.getElementById("modal-question");
  const modalGrid = document.getElementById("modal-grid");
  const modalHeadline = document.getElementById("modal-headline");
  const modalBody = document.getElementById("modal-body");
  const modalTags = document.getElementById("modal-tags");
  const modalMediaCol = document.getElementById("modal-media-col");
  const moodboardGrid = document.getElementById("moodboard-grid");

  // TV Modal refs
  const tvModal = document.getElementById("tv-modal");
  const closeTvBtn = document.getElementById("close-tv-btn");
  const tvGlitchFlash = document.getElementById("tv-glitch-flash");
  const tvCountdown = document.getElementById("tv-countdown");
  const tvCountdownNum = document.getElementById("tv-countdown-num");
  const tvRevealContent = document.getElementById("tv-reveal-content");
  const tvMediaSlot = document.getElementById("tv-media-slot");
  const tvRevealSubtitle = document.getElementById("tv-reveal-subtitle");
  const tvRevealName = document.getElementById("tv-reveal-name");
  const tvRevealCaption = document.getElementById("tv-reveal-caption");
  const replayRevealBtn = document.getElementById("replay-reveal-btn");
  const burstConfettiBtn = document.getElementById("burst-confetti-btn");
  const confettiCanvas = document.getElementById("confetti-canvas");

  // Editor refs
  const editorPanel = document.getElementById("editor-panel");
  const closeEditorBtn = document.getElementById("close-editor-btn");
  const copyCoordsBtn = document.getElementById("copy-coords-btn");
  const resetCoordsBtn = document.getElementById("reset-coords-btn");
  const editorToast = document.getElementById("editor-toast");

  // =========================================================
  // HELPERS
  // =========================================================
  function isVideoUrl(url) {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url || "");
  }

  function loadSavedLayout() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.clues) {
        CONFIG.clues.forEach((clue) => {
          if (saved.clues[clue.id]) {
            Object.assign(clue, saved.clues[clue.id]);
          }
        });
      }
      if (saved.tv) {
        Object.assign(CONFIG.tv, saved.tv);
      }
    } catch (_) {
      // Ignore invalid localStorage
    }
  }

  function saveLayout() {
    const payload = {
      clues: {},
      tv: {
        x: round1(CONFIG.tv.x),
        y: round1(CONFIG.tv.y),
        w: round1(CONFIG.tv.w),
        h: round1(CONFIG.tv.h),
      },
    };
    CONFIG.clues.forEach((c) => {
      payload.clues[c.id] = {
        x: round1(c.x),
        y: round1(c.y),
        w: round1(c.w),
        h: round1(c.h),
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  // =========================================================
  // INIT CONTENT & ROOM ASPECT RATIO
  // =========================================================
  function initIntro() {
    document.getElementById("intro-eyebrow").textContent = CONFIG.intro.eyebrow;
    document.getElementById("intro-title").textContent = CONFIG.intro.title;
    document.getElementById("intro-subtitle").textContent = CONFIG.intro.subtitle;
    document.getElementById("enter-btn-text").textContent = CONFIG.intro.buttonText;
    document.getElementById("hud-brand-text").textContent = CONFIG.intro.title;
  }

  function initRoomImage() {
    roomBgImg.src = CONFIG.roomImage;
    const syncRatio = () => {
      if (roomBgImg.naturalWidth && roomBgImg.naturalHeight) {
        const ratio = roomBgImg.naturalWidth / roomBgImg.naturalHeight;
        roomStage.style.setProperty("--img-ratio", ratio.toFixed(4));
      }
    };
    if (roomBgImg.complete) syncRatio();
    roomBgImg.addEventListener("load", syncRatio);
  }

  // =========================================================
  // RENDER HOTSPOTS + CENTER TV
  // =========================================================
  function createMediaNode(url, className) {
    if (!url) return null;
    if (isVideoUrl(url)) {
      const v = document.createElement("video");
      v.src = url;
      v.className = className;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      return v;
    }
    const img = document.createElement("img");
    img.src = url;
    img.className = className;
    img.alt = "";
    img.draggable = false;
    return img;
  }

  function renderHotspots() {
    hotspotsLayer.innerHTML = "";

    // 4 Clue Hotspots
    CONFIG.clues.forEach((clue, index) => {
      const el = document.createElement("div");
      el.className = "hotspot hotspot-clue";
      el.dataset.id = clue.id;
      el.dataset.index = String(index);
      applyBoxGeometry(el, clue);

      if (clue.previewMedia) {
        const media = createMediaNode(clue.previewMedia, "hotspot-media");
        if (media) el.appendChild(media);
      }

      const beacon = document.createElement("div");
      beacon.className = "hotspot-beacon";
      beacon.textContent = "+";
      el.appendChild(beacon);

      const tag = document.createElement("div");
      tag.className = "hotspot-tag";
      tag.innerHTML = `<span class="hotspot-tag-num">${clue.number}</span><span>${clue.shortLabel}</span>`;
      el.appendChild(tag);

      const resizeHandle = document.createElement("div");
      resizeHandle.className = "resize-handle";
      resizeHandle.textContent = "↘";
      el.appendChild(resizeHandle);

      // Hover cursor
      el.addEventListener("mouseenter", () => {
        if (editorMode) return;
        customCursor.classList.add("hovering");
        customCursor.classList.remove("hovering-tv");
        cursorLabel.textContent = `${clue.number} · ${clue.shortLabel}`;
      });
      el.addEventListener("mouseleave", () => {
        customCursor.classList.remove("hovering", "hovering-tv");
      });

      // Click -> zoom into clue (or play special easter egg animation first!)
      el.addEventListener("click", (e) => {
        if (editorMode || bonkInProgress) return;
        e.stopPropagation();
        triggerClueWithEasterEgg(index, clue);
      });

      attachEditorDrag(el, clue, resizeHandle);
      hotspotsLayer.appendChild(el);
    });

    // Center TV Hotspot
    const tv = CONFIG.tv;
    const tvEl = document.createElement("div");
    tvEl.className = "hotspot hotspot-tv";
    tvEl.dataset.id = tv.id;
    applyBoxGeometry(tvEl, tv);

    if (tv.suspenseMedia) {
      const media = createMediaNode(tv.suspenseMedia, "hotspot-media");
      if (media) tvEl.appendChild(media);
    }

    const staticCanvas = document.createElement("canvas");
    staticCanvas.className = "tv-static-canvas";
    staticCanvas.width = 160;
    staticCanvas.height = 100;
    tvEl.appendChild(staticCanvas);
    startTvStatic(staticCanvas);

    const overlay = document.createElement("div");
    overlay.className = "tv-overlay-ui";
    tvEl.appendChild(overlay);

    const tvResize = document.createElement("div");
    tvResize.className = "resize-handle";
    tvResize.textContent = "↘";
    tvEl.appendChild(tvResize);

    tvEl.addEventListener("mouseenter", () => {
      if (editorMode) return;
      customCursor.classList.add("hovering", "hovering-tv");
      cursorLabel.textContent = `${tv.number} · ${tv.shortLabel}`;
    });
    tvEl.addEventListener("mouseleave", () => {
      customCursor.classList.remove("hovering", "hovering-tv");
    });

    tvEl.addEventListener("click", (e) => {
      if (editorMode) return;
      e.stopPropagation();
      openTvReveal();
    });

    attachEditorDrag(tvEl, tv, tvResize);
    hotspotsLayer.appendChild(tvEl);

    renderProgressHud();
  }

  function applyBoxGeometry(el, box) {
    el.style.left = `${box.x}%`;
    el.style.top = `${box.y}%`;
    el.style.width = `${box.w}%`;
    el.style.height = `${box.h}%`;
    if (box.clipPath) {
      el.style.clipPath = box.clipPath;
    }
    if (box.skewY) {
      el.style.transform = `translate(-50%, -50%) skewY(${box.skewY}deg)`;
    } else {
      el.style.transform = "translate(-50%, -50%)";
    }
  }

  // =========================================================
  // CRT TV STATIC ANIMATION
  // =========================================================
  function startTvStatic(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.createImageData(w, h);
    let lastTime = 0;

    function tick(now) {
      if (now - lastTime > 65) {
        lastTime = now;
        const buf = imgData.data;
        for (let i = 0; i < buf.length; i += 4) {
          const v = Math.random() * 255;
          buf[i] = v;
          buf[i + 1] = v;
          buf[i + 2] = v;
          buf[i + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // =========================================================
  // CAMERA ZOOM INTO HOTSPOT
  // =========================================================
  function zoomCameraTo(box, scale = 2.15) {
    roomCamera.style.transformOrigin = `${box.x}% ${box.y}%`;
    roomCamera.style.transform = `scale(${scale})`;
    roomCamera.classList.add("zoomed");
  }

  function resetCameraZoom() {
    roomCamera.style.transform = "scale(1)";
    roomCamera.classList.remove("zoomed");
  }

  // =========================================================
  // SPECIAL EASTER EGG ROUTER (BUTTERFLY FLIGHT + GLASS BONK)
  // =========================================================
  function triggerClueWithEasterEgg(index, clue) {
    if (bonkInProgress) return;
    if (clue.id === "cinco-anos") {
      playGlassBonkThenOpen(index, clue);
    } else if (clue.id === "presa") {
      playButterflyFlightThenOpen(index, clue);
    } else if (clue.id === "tipo-homem") {
      playMugSpillThenOpen(index, clue);
    } else {
      openClue(index);
    }
  }

  function playCoffeeSpillSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // 1. Soft ceramic mug tip thud on cushion
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "triangle";
      thud.frequency.setValueAtTime(160, now);
      thud.frequency.exponentialRampToValueAtTime(58, now + 0.14);
      thudGain.gain.setValueAtTime(0.38, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.17);

      // 2. Filtered noise liquid spill / splash
      const bufSize = Math.floor(ctx.sampleRate * 0.65);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(750, now + 0.08);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.65);
      filter.Q.value = 1.8;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now + 0.06);
      nGain.gain.linearRampToValueAtTime(0.45, now + 0.15);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now + 0.06);
    } catch (_) {
      // Ignore if autoplay blocked
    }
  }

  function playMugSpillThenOpen(index, clue) {
    bonkInProgress = true;
    customCursor.classList.remove("hovering", "hovering-tv");

    // 1. Zoom smoothly toward the mug on the white sofa (anchored low so no bottom bar shows)
    roomCamera.style.transformOrigin = "72% 98%";
    roomCamera.style.transform = "scale(1.95)";
    roomCamera.classList.remove("zoomed");

    // 2. Trigger mug tipping over & coffee spilling onto the white cushion
    mugSpillStage.classList.remove("spilling");
    void mugSpillStage.offsetWidth;
    mugSpillStage.classList.add("spilling");

    // 3. Sound effect right as the mug tips & pours (~360ms)
    setTimeout(() => {
      playCoffeeSpillSound();
    }, 360);

    // 4. Open Clue 03 modal after the coffee spreads (~1850ms)
    setTimeout(() => {
      bonkInProgress = false;
      openClue(index);
      setTimeout(() => {
        mugSpillStage.classList.remove("spilling");
      }, 450);
    }, 1850);
  }

  function playFairyChimeSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.085);
        gain.gain.setValueAtTime(0.001, now + i * 0.085);
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.085 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.085);
        osc.stop(now + i * 0.085 + 0.48);
      });
    } catch (_) {
      // Ignore if autoplay blocked
    }
  }

  function playButterflyFlightThenOpen(index, clue) {
    bonkInProgress = true;
    customCursor.classList.remove("hovering", "hovering-tv");

    // 1. Light zoom toward the butterfly on the Christmas tree
    roomCamera.style.transformOrigin = "43.5% 38%";
    roomCamera.style.transform = "scale(1.65)";
    roomCamera.classList.remove("zoomed");

    // Reset flight stage
    butterflyFlightStage.classList.remove("active", "flying");
    treeNoButterflyPatch.classList.remove("visible");
    void butterflyFlightStage.offsetWidth;

    // 2. Friend appears in front of the butterfly & starts fluttering
    butterflyFlightStage.classList.add("active", "flying");

    // 3. At liftoff (~520ms) -> Butterfly disappears from tree + magical chime!
    setTimeout(() => {
      treeNoButterflyPatch.classList.add("visible");
      playFairyChimeSound();
    }, 520);

    // 4. After he flies off the top of the frame (~2150ms) -> Open Clue 01 modal!
    setTimeout(() => {
      bonkInProgress = false;
      openClue(index);
      setTimeout(() => {
        butterflyFlightStage.classList.remove("active", "flying");
        treeNoButterflyPatch.classList.remove("visible");
      }, 450);
    }, 2150);
  }

  // =========================================================
  // GLASS-BONK EASTER EGG SEQUENCE (RUNNING + THUD + OPEN CLUE)
  // =========================================================
  function playBonkSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // Low hollow glass "THUD / BONK"
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      gain.gain.setValueAtTime(0.65, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);

      // Brief glass rattle high overtone
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(620, now);
      osc2.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      gain2.gain.setValueAtTime(0.22, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.16);
    } catch (_) {
      // Ignore if autoplay blocked
    }
  }

  function playGlassBonkThenOpen(index, clue) {
    bonkInProgress = true;
    customCursor.classList.remove("hovering", "hovering-tv");

    // 1. Gentle zoom toward the left glass door so everyone sees him walking in from outside
    roomCamera.style.transformOrigin = "8% 36%";
    roomCamera.style.transform = "scale(1.85)";
    roomCamera.classList.remove("zoomed");

    // Reset & trigger outside walking + glass bonk animation
    glassBonkStage.classList.remove("active", "running");
    bonkImpact.classList.remove("hit");
    roomStage.classList.remove("bonk-shake");
    void glassBonkStage.offsetWidth;

    glassBonkStage.classList.add("active", "running");

    // 2. Right at 62% of the 1950ms animation (~1210ms) -> BONK ON THE OUTSIDE OF THE GLASS!
    setTimeout(() => {
      playBonkSound();
      bonkImpact.classList.add("hit");
      roomStage.classList.add("bonk-shake");
    }, 1210);

    // 3. After natural recoil pause (~2050ms) -> Open the clue modal!
    setTimeout(() => {
      bonkInProgress = false;
      openClue(index);
      setTimeout(() => {
        glassBonkStage.classList.remove("active", "running");
        bonkImpact.classList.remove("hit");
        roomStage.classList.remove("bonk-shake");
      }, 450);
    }, 2050);
  }

  // =========================================================
  // CLUE MODAL (4 QUESTIONS)
  // =========================================================
  function openClue(index) {
    const clue = CONFIG.clues[index];
    if (!clue) return;

    activeClueIndex = index;
    visitedClues.add(clue.id);

    const hotspotEl = hotspotsLayer.querySelector(`[data-id="${clue.id}"]`);
    if (hotspotEl) hotspotEl.classList.add("visited");

    zoomCameraTo(clue, 2.15);

    modalBadge.textContent = `PISTA ${clue.number} / 0${CONFIG.clues.length}`;
    modalQuestion.textContent = clue.question;
    modalHeadline.textContent = clue.answerHeadline;
    modalBody.textContent = clue.answerBody;

    // Tags
    modalTags.innerHTML = "";
    (clue.tags || []).forEach((t) => {
      const span = document.createElement("span");
      span.className = "modal-tag";
      span.textContent = `# ${t}`;
      modalTags.appendChild(span);
    });

    // Optional media
    modalMediaCol.innerHTML = "";
    if (clue.modalMedia) {
      modalGrid.classList.remove("no-media");
      modalMediaCol.hidden = false;
      const node = createMediaNode(clue.modalMedia, "");
      if (node && node.tagName === "VIDEO") {
        node.controls = true;
        node.muted = false;
      }
      if (node) modalMediaCol.appendChild(node);
    } else {
      modalGrid.classList.add("no-media");
      modalMediaCol.hidden = true;
    }

    // Special moodboard for "Coisas que lembram a pessoa"
    if (clue.layout === "moodboard" && Array.isArray(clue.items) && clue.items.length) {
      moodboardGrid.hidden = false;
      moodboardGrid.innerHTML = "";
      clue.items.forEach((item) => {
        const card = document.createElement("div");
        card.className = "mood-card";
        const visualHtml = item.image
          ? `<img src="${item.image}" alt="${item.label}" />`
          : `<span>${item.emoji || "✨"}</span>`;
        card.innerHTML = `
          <span class="mood-card-cat">${item.category}</span>
          <div class="mood-card-visual">${visualHtml}</div>
          <div class="mood-card-label">${item.label}</div>
        `;
        moodboardGrid.appendChild(card);
      });
    } else {
      moodboardGrid.hidden = true;
      moodboardGrid.innerHTML = "";
    }

    document.body.classList.add("modal-open");
    clueModal.classList.add("open");
    clueModal.setAttribute("aria-hidden", "false");
    renderProgressHud();
  }

  function closeClue() {
    // Pause any playing video inside clue modal
    clueModal.querySelectorAll("video").forEach((v) => v.pause());
    clueModal.classList.remove("open");
    clueModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    activeClueIndex = -1;
    resetCameraZoom();
  }

  // =========================================================
  // TV REVEAL MODAL (GRAND FINALE)
  // =========================================================
  let countdownTimer = null;

  function openTvReveal() {
    tvModalOpen = true;
    zoomCameraTo(CONFIG.tv, 2.6);
    document.body.classList.add("modal-open");
    tvModal.classList.add("open");
    tvModal.setAttribute("aria-hidden", "false");
    runRevealSequence();
  }

  function runRevealSequence() {
    clearInterval(countdownTimer);
    tvRevealContent.hidden = true;
    tvCountdown.hidden = false;
    tvMediaSlot.innerHTML = "";

    let count = 3;
    tvCountdownNum.textContent = String(count);

    countdownTimer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        tvCountdownNum.textContent = String(count);
      } else {
        clearInterval(countdownTimer);
        triggerFinalReveal();
      }
    }, 650);
  }

  function triggerFinalReveal() {
    tvCountdown.hidden = true;
    tvGlitchFlash.classList.remove("flash");
    void tvGlitchFlash.offsetWidth;
    tvGlitchFlash.classList.add("flash");

    const tv = CONFIG.tv;
    tvRevealSubtitle.textContent = tv.revealSubtitle;
    tvRevealName.textContent = tv.revealName;
    tvRevealCaption.textContent = tv.revealCaption;

    tvMediaSlot.innerHTML = "";
    if (tv.revealVideo) {
      const video = document.createElement("video");
      video.src = tv.revealVideo;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.loop = true;
      tvMediaSlot.appendChild(video);
      video.play().catch(() => {});
    } else if (tv.revealImage) {
      const img = document.createElement("img");
      img.src = tv.revealImage;
      img.alt = tv.revealName;
      tvMediaSlot.appendChild(img);
    } else {
      tvMediaSlot.innerHTML = `
        <div class="tv-placeholder-card">
          <div class="tv-placeholder-emoji">🎬</div>
          <div class="tv-placeholder-text">
            Coloque seu vídeo engraçado na pasta <strong>/assets</strong> e aponte em
            <code>config.js → tv.revealVideo</code> (ex: <code>"./assets/revelacao.mp4"</code>)
          </div>
        </div>
      `;
    }

    tvRevealContent.hidden = false;
    launchConfetti();
  }

  function closeTvReveal() {
    clearInterval(countdownTimer);
    tvModal.querySelectorAll("video").forEach((v) => v.pause());
    tvModal.classList.remove("open");
    tvModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    tvModalOpen = false;
    resetCameraZoom();
  }

  // =========================================================
  // PROGRESS HUD
  // =========================================================
  function renderProgressHud() {
    const total = CONFIG.clues.length;
    const count = visitedClues.size;
    progressText.textContent = `${count} / ${total} PISTAS ABERTAS`;

    hudDots.innerHTML = "";
    CONFIG.clues.forEach((clue, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "hud-clue-dot" + (visitedClues.has(clue.id) ? " visited" : "");
      dot.title = `${clue.number} · ${clue.shortLabel}`;
      dot.addEventListener("click", () => {
        triggerClueWithEasterEgg(idx, clue);
      });
      hudDots.appendChild(dot);
    });

    if (count >= total) {
      hudHint.textContent = "Todas as pistas abertas! Agora clique no computador no centro 💻";
      hudHint.style.color = "var(--accent)";
    } else {
      hudHint.textContent = "Passe o mouse pela sala para achar os easter eggs";
      hudHint.style.color = "";
    }
  }

  // =========================================================
  // PARALLAX & CUSTOM CURSOR LOOP
  // =========================================================
  window.addEventListener("mousemove", (e) => {
    // Custom cursor
    customCursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    if (roomEntered && !editorMode && !document.body.classList.contains("modal-open")) {
      customCursor.classList.add("visible");
    }

    // Smooth parallax offset (-1 to 1)
    if (!editorMode && !document.body.classList.contains("modal-open")) {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetPanX = -nx * 14;
      targetPanY = -ny * 10;
    } else {
      targetPanX = 0;
      targetPanY = 0;
    }
  });

  function animateParallax() {
    currentPanX += (targetPanX - currentPanX) * 0.08;
    currentPanY += (targetPanY - currentPanY) * 0.08;
    roomParallax.style.transform = `translate3d(${currentPanX.toFixed(2)}px, ${currentPanY.toFixed(2)}px, 0)`;
    requestAnimationFrame(animateParallax);
  }
  requestAnimationFrame(animateParallax);

  // =========================================================
  // VISUAL HOTSPOT EDITOR (DRAG & RESIZE — PRESS "E")
  // =========================================================
  function setEditorMode(enabled) {
    editorMode = enabled;
    document.body.classList.toggle("editor-mode", enabled);
    toggleEditorBtn.classList.toggle("active", enabled);
    editorPanel.hidden = !enabled;
    if (enabled) {
      targetPanX = 0;
      targetPanY = 0;
      customCursor.classList.remove("visible", "hovering", "hovering-tv");
    }
  }

  function attachEditorDrag(el, box, resizeHandle) {
    let mode = null; // "drag" | "resize"
    let startX = 0;
    let startY = 0;
    let startBox = null;

    const onDown = (e, action) => {
      if (!editorMode) return;
      e.preventDefault();
      e.stopPropagation();
      mode = action;
      startX = e.clientX;
      startY = e.clientY;
      startBox = { ...box };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    };

    const onMove = (e) => {
      const rect = roomStage.getBoundingClientRect();
      const dxPct = ((e.clientX - startX) / rect.width) * 100;
      const dyPct = ((e.clientY - startY) / rect.height) * 100;

      if (mode === "drag") {
        box.x = clamp(round1(startBox.x + dxPct), 2, 98);
        box.y = clamp(round1(startBox.y + dyPct), 2, 98);
      } else if (mode === "resize") {
        box.w = clamp(round1(startBox.w + dxPct * 2), 6, 80);
        box.h = clamp(round1(startBox.h + dyPct * 2), 6, 80);
      }
      applyBoxGeometry(el, box);
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      saveLayout();
      mode = null;
    };

    el.addEventListener("mousedown", (e) => {
      if (e.target === resizeHandle) return;
      onDown(e, "drag");
    });
    resizeHandle.addEventListener("mousedown", (e) => onDown(e, "resize"));
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // =========================================================
  // CONFETTI CELEBRATION
  // =========================================================
  let confettiParticles = [];
  let confettiRunning = false;

  function launchConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ["#ff2e3b", "#ff5c5c", "#ffffff", "#ffd166", "#d91c2a"];

    for (let i = 0; i < 120; i++) {
      confettiParticles.push({
        x: window.innerWidth * (0.25 + Math.random() * 0.5),
        y: window.innerHeight * 0.45,
        vx: (Math.random() - 0.5) * 16,
        vy: -Math.random() * 14 - 4,
        size: 5 + Math.random() * 7,
        color: colors[i % colors.length],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        life: 1,
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    const ctx = confettiCanvas.getContext("2d");
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiParticles = confettiParticles.filter((p) => p.life > 0.02);
    confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 0.009;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });

    if (confettiParticles.length > 0) {
      requestAnimationFrame(tickConfetti);
    } else {
      confettiRunning = false;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // =========================================================
  // EVENTS & KEYBOARD SHORTCUTS
  // =========================================================
  enterRoomBtn.addEventListener("click", () => {
    roomEntered = true;
    introScreen.classList.add("hidden");
    document.body.classList.add("room-active");
  });

  resetIntroBtn.addEventListener("click", () => {
    if (activeClueIndex !== -1) closeClue();
    if (tvModalOpen) closeTvReveal();
    setEditorMode(false);
    roomEntered = false;
    document.body.classList.remove("room-active");
    customCursor.classList.remove("visible");
    introScreen.classList.remove("hidden");
  });

  toggleEditorBtn.addEventListener("click", () => setEditorMode(!editorMode));
  closeEditorBtn.addEventListener("click", () => setEditorMode(false));

  copyCoordsBtn.addEventListener("click", () => {
    const out = {
      clues: CONFIG.clues.map((c) => ({ id: c.id, x: c.x, y: c.y, w: c.w, h: c.h })),
      tv: { x: CONFIG.tv.x, y: CONFIG.tv.y, w: CONFIG.tv.w, h: CONFIG.tv.h },
    };
    navigator.clipboard.writeText(JSON.stringify(out, null, 2)).then(() => {
      editorToast.hidden = false;
      setTimeout(() => (editorToast.hidden = true), 2400);
    });
  });

  resetCoordsBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  });

  closeClueBtn.addEventListener("click", closeClue);
  clueModal.addEventListener("click", (e) => {
    if (e.target === clueModal) closeClue();
  });

  prevClueBtn.addEventListener("click", () => {
    const prev = (activeClueIndex - 1 + CONFIG.clues.length) % CONFIG.clues.length;
    openClue(prev);
  });
  nextClueBtn.addEventListener("click", () => {
    const next = (activeClueIndex + 1) % CONFIG.clues.length;
    openClue(next);
  });

  closeTvBtn.addEventListener("click", closeTvReveal);
  tvModal.addEventListener("click", (e) => {
    if (e.target === tvModal) closeTvReveal();
  });
  replayRevealBtn.addEventListener("click", runRevealSequence);
  burstConfettiBtn.addEventListener("click", launchConfetti);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (tvModalOpen) closeTvReveal();
      else if (activeClueIndex !== -1) closeClue();
      else if (editorMode) setEditorMode(false);
    } else if ((e.key === "e" || e.key === "E") && roomEntered && !document.body.classList.contains("modal-open")) {
      setEditorMode(!editorMode);
    } else if (e.key === "Enter" && !roomEntered) {
      enterRoomBtn.click();
    } else if (roomEntered && !editorMode && !bonkInProgress && !document.body.classList.contains("modal-open")) {
      const num = Number(e.key);
      if (num >= 1 && num <= CONFIG.clues.length) {
        const clue = CONFIG.clues[num - 1];
        triggerClueWithEasterEgg(num - 1, clue);
      } else if (num === CONFIG.clues.length + 1) {
        openTvReveal();
      }
    }
  });

  // Boot
  loadSavedLayout();
  initIntro();
  initRoomImage();
  renderHotspots();
})();
