(() => {
  // Master switches for the Visitor Welcome Check-In:
  // - Set `enabled: false` when you graduate or become a teacher to disable the gate.
  // - Set `allowSkip: true` to show the Skip button.
  // - Set `playfulSkip: true` to make Skip dodge on hover (laptop) & tap (mobile);
  //   set `playfulSkip: false` when you want Skip to actually let visitors bypass.
  const VISITOR_GATE_CONFIG = {
    enabled: true,
    allowSkip: true,
    playfulSkip: true,
    endpoint: "https://formsubmit.co/ajax/sanjid.cse.ruet@gmail.com"
  };

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const printCvBtn = document.getElementById("print-cv-btn");
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-tile");
  const readProgress = document.getElementById("read-progress");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const emailText = document.getElementById("email-text");
  const yearEl = document.getElementById("current-year");
  const floatingTop = document.getElementById("floating-top");
  const toastEl = document.getElementById("toast");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Current year
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Toast helper
  let toastTimer;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  };

  // Visitor Welcome Check-In Gate
  const visitorGate = document.getElementById("visitor-gate");
  const vgForm = document.getElementById("vg-form");
  const vgSkip = document.getElementById("vg-skip");
  const vgSubmit = document.getElementById("vg-submit");
  const vgRelInput = document.getElementById("vg-relationship");
  const vgStudentInput = document.getElementById("vg-is-student");
  const vgOccLabel = document.getElementById("vg-occupation-label");
  const vgOccInput = document.getElementById("vg-occupation");

  const closeVisitorGate = () => {
    if (!visitorGate) return;
    visitorGate.classList.add("closing");
    document.body.classList.remove("gate-locked");
    setTimeout(() => {
      visitorGate.hidden = true;
      visitorGate.classList.remove("closing");
    }, 260);
  };

  if (
    VISITOR_GATE_CONFIG.enabled &&
    visitorGate &&
    !localStorage.getItem("visitor-checked-in") &&
    !sessionStorage.getItem("visitor-skipped")
  ) {
    visitorGate.hidden = false;
    document.body.classList.add("gate-locked");
  }

  const bindChipGroup = (containerId, hiddenInput, onSelect) => {
    const container = document.getElementById(containerId);
    if (!container || !hiddenInput) return;
    const chips = container.querySelectorAll(".vg-chip");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        hiddenInput.value = chip.dataset.value || "";
        if (onSelect) onSelect(hiddenInput.value);
      });
    });
  };

  bindChipGroup("vg-relation-chips", vgRelInput);
  bindChipGroup("vg-student-chips", vgStudentInput, (val) => {
    if (!vgOccLabel || !vgOccInput) return;
    if (val.startsWith("Yes")) {
      vgOccLabel.textContent = "University / School & Department";
      vgOccInput.placeholder = "e.g., RUET CSE (24 Batch) or College";
    } else {
      vgOccLabel.textContent = "Occupation / Organization";
      vgOccInput.placeholder = "e.g., Software Engineer, Lecturer, Researcher";
    }
  });

  if (vgSkip) {
    vgSkip.hidden = !VISITOR_GATE_CONFIG.allowSkip;
    const vgCard = visitorGate ? visitorGate.querySelector(".vg-card") : null;
    const teaseLabels = [
      "Nice try!",
      "Say hi first!",
      "Too slow!",
      "Catch me!",
      "Just 15 sec!"
    ];
    let dodgeCount = 0;
    let lastX = 0;
    let lastY = 0;

    const dodgeSkipButton = () => {
      if (!vgCard) return;
      const cardRect = vgCard.getBoundingClientRect();
      const btnRect = vgSkip.getBoundingClientRect();

      // Natural un-transformed position relative to card
      const baseLeft = btnRect.left - cardRect.left - lastX;
      const baseTop = btnRect.top - cardRect.top - lastY;

      const pad = 16;
      const minX = pad - baseLeft;
      const maxX = cardRect.width - btnRect.width - pad - baseLeft;
      const minY = pad - baseTop;
      const maxY = Math.min(180, cardRect.height - btnRect.height - pad - baseTop);

      // Pick a new spot noticeably away from the current spot
      let nextX = lastX;
      let nextY = lastY;
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidateX = minX + Math.random() * Math.max(0, maxX - minX);
        const candidateY = minY + Math.random() * Math.max(0, maxY - minY);
        if (Math.hypot(candidateX - lastX, candidateY - lastY) > 65 || attempt === 5) {
          nextX = Math.round(candidateX);
          nextY = Math.round(candidateY);
          break;
        }
      }

      lastX = nextX;
      lastY = nextY;
      vgSkip.classList.add("dodged");
      vgSkip.textContent = teaseLabels[dodgeCount % teaseLabels.length];
      vgSkip.style.transform = `translate(${nextX}px, ${nextY}px)`;
      dodgeCount++;
    };

    vgSkip.addEventListener("pointerenter", (e) => {
      if (VISITOR_GATE_CONFIG.playfulSkip && e.pointerType === "mouse") {
        dodgeSkipButton();
      }
    });

    vgSkip.addEventListener("click", (e) => {
      if (VISITOR_GATE_CONFIG.playfulSkip) {
        e.preventDefault();
        dodgeSkipButton();
        return;
      }
      sessionStorage.setItem("visitor-skipped", "1");
      closeVisitorGate();
    });
  }

  if (vgForm) {
    vgForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(vgForm);
      const name = String(formData.get("name") || "Guest").trim();
      const payload = {
        _subject: `Portfolio Visitor Check-In: ${name} (${formData.get("relationship")})`,
        _template: "table",
        _captcha: "false",
        name,
        relationship: formData.get("relationship"),
        is_student: formData.get("is_student"),
        location: formData.get("location"),
        occupation_or_institution: formData.get("occupation"),
        visited_at: new Date().toLocaleString()
      };

      if (vgSubmit) {
        vgSubmit.disabled = true;
        const span = vgSubmit.querySelector("span");
        if (span) span.textContent = "Entering...";
      }

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);
        await fetch(VISITOR_GATE_CONFIG.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
      } catch {
        // Do not block portfolio access if offline or network is slow
      }

      localStorage.setItem("visitor-checked-in", "1");
      closeVisitorGate();
      showToast(`Welcome, ${name}!`);
    });
  }

  // Theme initialization & toggle
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }

  const toggleTheme = () => {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    showToast(`Switched to ${next} theme`);
  };

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // Print Academic CV
  if (printCvBtn) {
    printCvBtn.addEventListener("click", () => window.print());
  }

  // Mobile menu toggle
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Project category filter
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // Copy email helper
  const copyEmail = async () => {
    if (!emailText) return;
    const addr = emailText.textContent.trim();
    try {
      await navigator.clipboard.writeText(addr);
      showToast(`Copied ${addr}`);
      if (copyEmailBtn) {
        const labelSpan = copyEmailBtn.querySelector("span") || copyEmailBtn;
        const original = labelSpan.textContent;
        labelSpan.textContent = "Copied!";
        setTimeout(() => {
          labelSpan.textContent = original;
        }, 1800);
      }
    } catch {
      showToast("Select and copy email manually");
    }
  };

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", copyEmail);
  }

  // Active nav link & scroll progress & floating back-to-top
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".main-nav a");

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  const onScroll = () => {
    const scrollTop = window.scrollY;
    if (readProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      readProgress.style.width = `${pct}%`;
    }
    if (floatingTop) {
      floatingTop.classList.toggle("visible", scrollTop > 420);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (floatingTop) {
    floatingTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Scroll-reveal chapters
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Cursor spotlight glow on panels & project tiles
  document.querySelectorAll(".panel, .project-tile").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Interactive Academic Trajectory Roadmap
  const roadmapSteps = document.querySelectorAll(".roadmap-step");
  const roadmapDetailText = document.getElementById("roadmap-detail-text");
  const phaseNotes = {
    "1": "Currently mastering Algorithm Analysis, Data Structures, and Machine Learning foundations while building practical academic tools at RUET (2nd Year, Even Semester).",
    "2": "Targeting faculty-supervised undergraduate research in AI/ML and Algorithms, contributing to open-source research codebases, and authoring a B.Sc. thesis.",
    "3": "Pursuing graduate research (M.Sc./Ph.D.) and serving as a university faculty member dedicated to high-impact research and inspiring student mentorship."
  };

  roadmapSteps.forEach((step) => {
    step.addEventListener("click", () => {
      roadmapSteps.forEach((s) => s.classList.remove("active"));
      step.classList.add("active");
      if (roadmapDetailText && phaseNotes[step.dataset.phase]) {
        roadmapDetailText.textContent = phaseNotes[step.dataset.phase];
      }
    });
  });

  // Animated Stat Count-Up
  const counters = document.querySelectorAll(".count-up");
  if (!prefersReducedMotion) {
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.target);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const duration = 900;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(decimals);
      };
      requestAnimationFrame(tick);
    });
  }

  // Smooth Role Rotator
  const roleEl = document.getElementById("role-rotator");
  if (roleEl && !prefersReducedMotion) {
    const roles = [
      "Aspiring University Educator & CS Researcher",
      "Algorithms & Data Structures Enthusiast",
      "Machine Learning & Open-Source Builder"
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const typeLoop = () => {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx--;
        roleEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(typeLoop, 320);
          return;
        }
        setTimeout(typeLoop, 26);
      } else {
        charIdx++;
        roleEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(typeLoop, 2600);
          return;
        }
        setTimeout(typeLoop, 42);
      }
    };
    setTimeout(typeLoop, 2800);
  }

  // Quick Jump / Command Palette (Ctrl+K)
  const cmdBackdrop = document.getElementById("cmd-backdrop");
  const cmdOpenBtn = document.getElementById("cmd-open-btn");
  const cmdCloseBtn = document.getElementById("cmd-close");
  const cmdInput = document.getElementById("cmd-input");
  const cmdItems = document.querySelectorAll(".cmd-item");

  const openCmd = () => {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = false;
    if (cmdInput) {
      cmdInput.value = "";
      cmdItems.forEach((item) => (item.hidden = false));
      cmdInput.focus();
    }
  };

  const closeCmd = () => {
    if (cmdBackdrop) cmdBackdrop.hidden = true;
  };

  if (cmdOpenBtn) cmdOpenBtn.addEventListener("click", openCmd);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener("click", closeCmd);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop) closeCmd();
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.hidden) openCmd();
      else closeCmd();
    } else if (e.key === "Escape" && cmdBackdrop && !cmdBackdrop.hidden) {
      closeCmd();
    }
  });

  if (cmdInput) {
    cmdInput.addEventListener("input", () => {
      const q = cmdInput.value.trim().toLowerCase();
      cmdItems.forEach((item) => {
        const match = item.textContent.toLowerCase().includes(q);
        item.hidden = !match;
      });
    });
  }

  cmdItems.forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.dataset.action;
      closeCmd();
      if (action.startsWith("nav:")) {
        const target = document.querySelector(action.slice(4));
        if (target) target.scrollIntoView({ behavior: "smooth" });
      } else if (action === "print") {
        window.print();
      } else if (action === "theme") {
        toggleTheme();
      } else if (action === "copy-email") {
        copyEmail();
      }
    });
  });

  // Interactive Algorithmic Particle Network Canvas
  const canvas = document.getElementById("hero-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    const nodes = [];
    const NODE_COUNT = 34;

    const resize = () => {
      width = canvas.width = hero.clientWidth;
      height = canvas.height = hero.clientHeight;
    };

    const initNodes = () => {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: Math.random() * 1.8 + 1.5
        });
      }
    };

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    hero.addEventListener("pointerleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = root.getAttribute("data-theme") === "dark";
      const nodeColor = isDark ? "rgba(103, 184, 247, 0.42)" : "rgba(11, 79, 124, 0.28)";
      const lineRGB = isDark ? "103, 184, 247" : "11, 79, 124";

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / 135) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 160) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - mdist / 160) * 0.28})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }

      requestAnimationFrame(draw);
    };

    resize();
    initNodes();
    window.addEventListener("resize", () => {
      resize();
      initNodes();
    });
    requestAnimationFrame(draw);
  }
})();
