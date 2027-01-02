(() => {
  // Master switches for the Visitor Welcome Check-In:
  // - Set `enabled: false` when you graduate or become a teacher to disable the gate.
  // - Set `allowSkip: true` to show the Skip button.
  // - Set `playfulSkip: true` to make Skip dodge on hover (laptop) & tap (mobile);
  //   set `playfulSkip: false` when you want Skip to actually let visitors bypass.
  const VISITOR_GATE_CONFIG = {
    enabled: true,
    allowSkip: true,
    playfulSkip: false,
    endpoint: "https://formsubmit.co/ajax/sanjid.cse.ruet@gmail.com"
  };

  // Automated Guestbook Web App URL (Google Apps Script):
  // Paste your deployed Apps Script Web App URL below to make all notes appear
  // automatically across all devices while managing/deleting rows in Google Sheets.
  const GUESTBOOK_CONFIG = {
    apiUrl: "https://script.google.com/macros/s/AKfycbxso-pRKw1Bxf9524lSYJAwefciJdFY-gue0j-VBId2QOSSrhbwGLPPSDItdA4mcaah/exec"
  };

  // Future-Ready Publications, Teaching Notes & Reading Log:
  // Add new items here anytime as you publish papers, write study notes, or teach!
  const PORTFOLIO_ARCHIVE = [
    {
      type: "Research Identity",
      status: "Verified",
      upcoming: false,
      title: "ORCID Researcher Profile (0009-0004-1656-6794)",
      description: "Persistent researcher identifier linking upcoming publications, preprints, and academic contributions.",
      linkText: "View ORCID Record",
      linkUrl: "https://orcid.org/0009-0004-1656-6794"
    },
    {
      type: "Editorial Writing",
      status: "Published · 2024",
      upcoming: false,
      title: "Sampriti — Student's Forum Souvenir Foreword",
      description: "Authored the editorial message and coordinated student literary contributions as President of Student's Forum 2024 (SBC).",
      linkText: "",
      linkUrl: ""
    },
    {
      type: "Publications",
      status: "In Preparation",
      upcoming: true,
      title: "Undergraduate Research & Conference Papers",
      description: "Building theoretical foundations in Algorithm Analysis (CSE 2201), Numerical Methods (CSE 2203), and ML/DL for upcoming 3rd–4th year research.",
      linkText: "",
      linkUrl: ""
    },
    {
      type: "Teaching & Notes",
      status: "Coming Soon",
      upcoming: true,
      title: "CSE Study Guides & Peer Lecture Notes",
      description: "Curated notes on Structured Programming (C), Data Structures, OOP (Java), and Algorithms for juniors and fellow students.",
      linkText: "",
      linkUrl: ""
    }
  ];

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

  // Preview & Print Academic CV Modal
  const cvPreviewBackdrop = document.getElementById("cv-preview-backdrop");
  const cvPreviewBody = document.getElementById("cv-preview-body");
  const cvModalClose = document.getElementById("cv-modal-close");
  const cvModalPrint = document.getElementById("cv-modal-print");
  const cvSource = document.querySelector(".cv-print-only");

  const openCvPreview = () => {
    if (!cvPreviewBackdrop || !cvPreviewBody || !cvSource) {
      window.print();
      return;
    }
    if (!cvPreviewBody.hasChildNodes()) {
      cvPreviewBody.innerHTML = cvSource.innerHTML;
    }
    cvPreviewBackdrop.hidden = false;
  };

  const closeCvPreview = () => {
    if (cvPreviewBackdrop) cvPreviewBackdrop.hidden = true;
  };

  if (printCvBtn) {
    printCvBtn.addEventListener("click", openCvPreview);
  }
  if (cvModalClose) {
    cvModalClose.addEventListener("click", closeCvPreview);
  }
  if (cvModalPrint) {
    cvModalPrint.addEventListener("click", () => window.print());
  }
  if (cvPreviewBackdrop) {
    cvPreviewBackdrop.addEventListener("click", (e) => {
      if (e.target === cvPreviewBackdrop) closeCvPreview();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cvPreviewBackdrop && !cvPreviewBackdrop.hidden) {
      closeCvPreview();
    }
  });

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (floatingTop) {
    floatingTop.addEventListener("click", scrollToTop);
  }

  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToTop();
    });
  });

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

  // Render Future-Ready Publications, Notes & Reading Archive
  const archiveGrid = document.getElementById("archive-grid");
  if (archiveGrid) {
    archiveGrid.innerHTML = PORTFOLIO_ARCHIVE.map((item) => {
      const linkHtml = item.linkUrl
        ? `<a class="archive-link" href="${item.linkUrl}" target="_blank" rel="noopener noreferrer">${item.linkText} &nearr;</a>`
        : "";
      return `
        <article class="archive-card">
          <div class="archive-meta">
            <span>${item.type}</span>
            <span class="archive-status ${item.upcoming ? "upcoming" : ""}">${item.status}</span>
          </div>
          <h4>${item.title}</h4>
          <p>${item.description}</p>
          ${linkHtml}
        </article>
      `;
    }).join("");
  }

  // RUET CSE Coursework Explorer (1-1 to 2-2)
  const RUET_COURSEWORK = {
    "2-2": [
      { code: "CSE 2201", title: "Algorithm Analysis and Design", credit: "3.00" },
      { code: "CSE 2202", title: "Algorithm Analysis and Design Sessional", credit: "1.50" },
      { code: "CSE 2203", title: "Numerical Methods", credit: "3.00" },
      { code: "CSE 2204", title: "Numerical Methods Sessional", credit: "0.75" },
      { code: "CSE 2205", title: "Microprocessors, Microcontrollers & Assembly", credit: "3.00" },
      { code: "CSE 2206", title: "Microprocessors & Assembly Sessional", credit: "1.50" },
      { code: "CSE 2200", title: "Technical Writing and Presentation Sessional", credit: "0.75" },
      { code: "Math 2213", title: "Complex Variable, PDE & Harmonic Analysis", credit: "3.00" },
      { code: "Hum 2213", title: "Industrial Management and Accountancy", credit: "3.00" }
    ],
    "2-1": [
      { code: "CSE 2100", title: "Software Development Project I", credit: "0.75" },
      { code: "CSE 2101", title: "Discrete Mathematics", credit: "3.00" },
      { code: "CSE 2102", title: "Discrete Mathematics Sessional", credit: "1.50" },
      { code: "CSE 2103", title: "Digital Logic Design", credit: "3.00" },
      { code: "CSE 2104", title: "Digital Logic Design Sessional", credit: "1.50" },
      { code: "EEE 2151", title: "Electrical Drives and Instrumentations", credit: "3.00" },
      { code: "EEE 2152", title: "Electrical Drives & Instrumentations Sessional", credit: "0.75" },
      { code: "Math 2113", title: "Vector Analysis and Linear Algebra", credit: "3.00" },
      { code: "Hum 2113", title: "Economics, Government and Sociology", credit: "3.00" }
    ],
    "1-2": [
      { code: "CSE 1200", title: "Competitive Programming Sessional", credit: "0.75" },
      { code: "CSE 1201", title: "Data Structure", credit: "3.00" },
      { code: "CSE 1202", title: "Data Structure Sessional", credit: "1.50" },
      { code: "CSE 1203", title: "Object Oriented Programming", credit: "3.00" },
      { code: "CSE 1204", title: "Object Oriented Programming Sessional", credit: "1.50" },
      { code: "EEE 1251", title: "Electronic Devices and Circuits", credit: "3.00" },
      { code: "EEE 1252", title: "Electronic Devices and Circuits Sessional", credit: "1.50" },
      { code: "Math 1213", title: "Coordinate Geometry & Ordinary Diff. Equation", credit: "3.00" },
      { code: "Phy 1213", title: "Physics", credit: "3.00" },
      { code: "Phy 1214", title: "Physics Sessional", credit: "0.75" }
    ],
    "1-1": [
      { code: "CSE 1100", title: "Computer Fundamentals and Ethics Sessional", credit: "0.75" },
      { code: "CSE 1101", title: "Structured Programming", credit: "3.00" },
      { code: "CSE 1102", title: "Structured Programming Sessional", credit: "1.50" },
      { code: "EEE 1151", title: "Basic Electrical Engineering", credit: "3.00" },
      { code: "EEE 1152", title: "Basic Electrical Engineering Sessional", credit: "0.75" },
      { code: "Math 1113", title: "Differential and Integral Calculus", credit: "3.00" },
      { code: "Hum 1113", title: "Functional English", credit: "3.00" },
      { code: "Hum 1114", title: "Functional English Sessional", credit: "0.75" },
      { code: "Chem 1113", title: "Inorganic and Physical Chemistry", credit: "3.00" },
      { code: "Chem 1114", title: "Inorganic and Physical Chemistry Sessional", credit: "0.75" }
    ]
  };

  const cwGrid = document.getElementById("cw-grid");
  const cwTabs = document.querySelectorAll(".cw-tab");

  const renderCoursework = (sem) => {
    if (!cwGrid || !RUET_COURSEWORK[sem]) return;
    cwGrid.innerHTML = RUET_COURSEWORK[sem]
      .map(
        (c) => `
        <div class="cw-item">
          <span class="cw-code">${c.code}</span>
          <span class="cw-title">${c.title}</span>
          <span class="cw-credit">${c.credit} cr</span>
        </div>`
      )
      .join("");
  };

  if (cwGrid) {
    renderCoursework("2-2");
    cwTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        cwTabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        renderCoursework(tab.dataset.sem);
      });
    });
  }

  // RUET 8-Semester Progress Tracker Sync
  const semNote = document.getElementById("sem-note");
  const SEM_NOTES = {
    "1-1": "1st Year Odd (Completed): Structured Programming (C), Calculus, Basic Electrical & Functional English.",
    "1-2": "1st Year Even (3.95 CGPA Excellence Award): Data Structures, OOP (Java/C++), Competitive Programming & ODEs.",
    "2-1": "2nd Year Odd (Completed): Discrete Mathematics, Digital Logic Design, Linear Algebra & Software Project I.",
    "2-2": "Currently in 2-2 (Even Semester): Algorithm Analysis, Numerical Methods, Microprocessors & Technical Writing.",
    "3-1": "3rd Year Odd (Upcoming): Core systems, deeper algorithmic study, and starting faculty-mentored research.",
    "3-2": "3rd Year Even (Upcoming): Research specialization, ML/AI projects, and preparing academic publications.",
    "4-1": "4th Year Odd (Upcoming): Undergraduate B.Sc. Thesis Phase I and advanced electives.",
    "4-2": "4th Year Even (Goal): B.Sc. Thesis defense, graduation, and transition to graduate study & teaching."
  };

  document.querySelectorAll("#sem-steps .sem-node").forEach((node) => {
    node.addEventListener("click", () => {
      const sem = node.dataset.sem;
      if (semNote && SEM_NOTES[sem]) {
        semNote.textContent = SEM_NOTES[sem];
      }
      const matchingTab = Array.from(cwTabs).find((t) => t.dataset.sem === sem);
      if (matchingTab) {
        matchingTab.click();
      }
    });
  });

  // Interactive Project Case-Study Modal
  const PROJECT_CASE_STUDIES = {
    alumni: {
      tag: "Web · Community Platform",
      title: "Sonar Bangla College Alumni Directory",
      summary: "An end-to-end alumni networking platform built to reconnect past students, seniors, and juniors across institutions and batches.",
      problem: "College alumni often lose touch after graduation because there is no centralized, searchable directory with batch and location context.",
      highlights: [
        "Interactive geographic map showing where alumni are currently located.",
        "Multi-criteria filtering by institution, batch, and academic program with instant search & sort.",
        "Dedicated 'Memory Vault' for throwback stories, dark mode support, and verified member badges."
      ],
      stack: ["HTML5", "CSS3", "JavaScript", "Interactive Map"],
      repo: "https://github.com/sanjid-alam-2403057/college-alumni-directory"
    },
    "exam-rank": {
      tag: "TypeScript · Academic Tool",
      title: "exam-rank",
      summary: "Type-safe academic ranking and performance evaluation tool designed for students and educators.",
      problem: "Manual spreadsheet ranking for academic assessments is error-prone and slow to compare across cohorts.",
      highlights: [
        "Clean TypeScript data models for student scores and rank computation.",
        "Structured sorting and comparative performance views for academic evaluation."
      ],
      stack: ["TypeScript", "Academic Analytics"],
      repo: "https://github.com/sanjid-alam-2403057/exam-rank"
    },
    neetcode: {
      tag: "C++ · Algorithms & DSA",
      title: "neetcode-submissions",
      summary: "A growing, well-organized C++ archive of NeetCode.io algorithmic and data-structure problem solutions.",
      problem: "Building deep intuition in algorithms requires systematic practice and revisiting optimal time/space trade-offs.",
      highlights: [
        "Solutions spanning arrays, hashing, trees, graphs, and dynamic programming in C++.",
        "Reinforces core concepts from CSE 1201 (Data Structure) and CSE 2201 (Algorithm Analysis)."
      ],
      stack: ["C++", "Data Structures", "Algorithms"],
      repo: "https://github.com/sanjid-alam-2403057/neetcode-submissions"
    },
    skillbridge: {
      tag: "Open Source · MIT License",
      title: "SKILLBRIDGE",
      summary: "An open-source student initiative aimed at bridging skill gaps and structuring peer learning pathways.",
      problem: "Students often struggle to connect classroom theory with practical project and skill milestones.",
      highlights: [
        "Open-source MIT-licensed structure ready for collaborative student contributions.",
        "Focused on accessible, structured skill progression."
      ],
      stack: ["Open Source", "MIT License", "EdTech"],
      repo: "https://github.com/sanjid-alam-2403057/SKILLBRIDGE"
    },
    traintracker: {
      tag: "Java · Object-Oriented Systems",
      title: "TrainTracker",
      summary: "Object-oriented Java application built to manage train schedules, routes, and transit tracking workflows.",
      problem: "Applying OOP principles (CSE 1203) to model real-world entities like routes, schedules, and live train states.",
      highlights: [
        "Modular Java class design separating route scheduling from status tracking.",
        "Clean, extensible architecture for transit management."
      ],
      stack: ["Java", "OOP", "Systems Design"],
      repo: "https://github.com/sanjid-alam-2403057/TrainTracker"
    },
    scartch: {
      tag: "C · Systems & Security",
      title: "ScartchSecureSystem",
      summary: "Prepaid mobile recharge card management system in C with dual admin/user interfaces, sales tracking, and security controls.",
      problem: "Demonstrating secure state management, role separation, and file-backed persistence using pure C.",
      highlights: [
        "Separate Admin and User workflows for card generation, recharge validation, and sales logs.",
        "Built-in security checks against invalid or reused card pins."
      ],
      stack: ["C", "File I/O", "Role-Based CLI"],
      repo: "https://github.com/sanjid-alam-2403057/ScartchSecureSystem"
    },
    "students-info": {
      tag: "C · Academic Administration",
      title: "Students-Info-Management",
      summary: "Menu-driven student records management system written in C under the MIT License.",
      problem: "Providing a lightweight, reliable CLI utility for storing, querying, and updating student academic records.",
      highlights: [
        "Structured C records with CRUD operations via an intuitive menu-driven interface.",
        "Persistent storage and clean input validation."
      ],
      stack: ["C", "MIT License", "Structured Programming"],
      repo: "https://github.com/sanjid-alam-2403057/Students-Info-Management"
    },
    "study-desk": {
      tag: "HTML / CSS · Web Archive",
      title: "study-desk & Community Web Projects",
      summary: "A collection of focused web interfaces including study-desk, school-alumni-directory, coaching, and rajshahi-mango-shop.",
      problem: "Practicing responsive layout, clean UI hierarchy, and domain-specific web design across academic and local use cases.",
      highlights: [
        "Includes study-desk for focused student study workflows.",
        "Includes community directories and local commerce prototypes."
      ],
      stack: ["HTML5", "CSS3", "Responsive UI"],
      repo: "https://github.com/sanjid-alam-2403057?tab=repositories"
    }
  };

  const caseBackdrop = document.getElementById("case-backdrop");
  const caseClose = document.getElementById("case-close");
  const caseTag = document.getElementById("case-tag");
  const caseTitle = document.getElementById("case-title");
  const caseSummary = document.getElementById("case-summary");
  const caseProblem = document.getElementById("case-problem");
  const caseHighlights = document.getElementById("case-highlights");
  const caseStack = document.getElementById("case-stack");
  const caseRepoLink = document.getElementById("case-repo-link");

  const closeCaseModal = () => {
    if (caseBackdrop) caseBackdrop.hidden = true;
  };

  document.querySelectorAll(".tile-case-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = PROJECT_CASE_STUDIES[btn.dataset.project];
      if (!data || !caseBackdrop) return;
      if (caseTag) caseTag.textContent = data.tag;
      if (caseTitle) caseTitle.textContent = data.title;
      if (caseSummary) caseSummary.textContent = data.summary;
      if (caseProblem) caseProblem.textContent = data.problem;
      if (caseHighlights) {
        caseHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join("");
      }
      if (caseStack) {
        caseStack.innerHTML = data.stack.map((s) => `<span>${s}</span>`).join("");
      }
      if (caseRepoLink) caseRepoLink.href = data.repo;
      caseBackdrop.hidden = false;
    });
  });

  if (caseClose) caseClose.addEventListener("click", closeCaseModal);
  if (caseBackdrop) {
    caseBackdrop.addEventListener("click", (e) => {
      if (e.target === caseBackdrop) closeCaseModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && caseBackdrop && !caseBackdrop.hidden) {
      closeCaseModal();
    }
  });

  // #9 Research Deep-Dive Accordion
  document.querySelectorAll("#research-accordion .accordion-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".accordion-item");
      const body = item ? item.querySelector(".accordion-body") : null;
      if (!item || !body) return;
      const isOpen = item.classList.toggle("open");
      trigger.setAttribute("aria-expanded", String(isOpen));
      body.hidden = !isOpen;
    });
  });

  // #1 Interactive Teaching Corner: Mini Algorithm Visualizer
  const vizStage = document.getElementById("viz-stage");
  const vizStatus = document.getElementById("viz-status");
  const vizStepBtn = document.getElementById("viz-step-btn");
  const vizPlayBtn = document.getElementById("viz-play-btn");
  const vizResetBtn = document.getElementById("viz-reset-btn");
  const vizTabs = document.querySelectorAll(".viz-tab");

  if (vizStage && vizStatus) {
    let algoMode = "bsearch";
    let arr = [];
    let target = 0;
    let lo = 0;
    let hi = 0;
    let mid = -1;
    let foundIdx = -1;
    let sortI = 0;
    let sortJ = 0;
    let done = false;
    let playTimer = null;

    const stopAutoPlay = () => {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
        if (vizPlayBtn) vizPlayBtn.textContent = "Auto Play";
      }
    };

    const renderViz = () => {
      const maxVal = Math.max(...arr, 1);
      vizStage.innerHTML = arr
        .map((val, idx) => {
          let cls = "viz-cell";
          if (algoMode === "bsearch") {
            if (idx === foundIdx) cls += " found";
            else if (idx === mid) cls += " active";
            else if (idx < lo || idx > hi) cls += " dim";
          } else {
            if (done || idx >= arr.length - sortI) cls += " found";
            else if (idx === sortJ || idx === sortJ + 1) cls += " active";
          }
          const heightPx = Math.max(24, Math.round((val / maxVal) * 96));
          return `<div class="${cls}"><div class="viz-bar" style="height:${heightPx}px"></div><span class="viz-val">${val}</span></div>`;
        })
        .join("");
    };

    const resetViz = () => {
      stopAutoPlay();
      done = false;
      foundIdx = -1;
      mid = -1;
      if (algoMode === "bsearch") {
        const set = new Set();
        while (set.size < 9) set.add(Math.floor(Math.random() * 85) + 10);
        arr = Array.from(set).sort((a, b) => a - b);
        target = arr[Math.floor(Math.random() * arr.length)];
        lo = 0;
        hi = arr.length - 1;
        vizStatus.textContent = `Target: ${target} · Range [${lo}..${hi}]. Press Step or Auto Play.`;
      } else {
        arr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 80) + 15);
        sortI = 0;
        sortJ = 0;
        vizStatus.textContent = "Bubble Sort ready. Press Step or Auto Play.";
      }
      renderViz();
    };

    const stepViz = () => {
      if (done) {
        stopAutoPlay();
        return;
      }
      if (algoMode === "bsearch") {
        if (lo > hi) {
          done = true;
          vizStatus.textContent = `Target ${target} not found.`;
          stopAutoPlay();
          renderViz();
          return;
        }
        mid = Math.floor((lo + hi) / 2);
        if (arr[mid] === target) {
          foundIdx = mid;
          done = true;
          vizStatus.textContent = `Found ${target} at index ${mid} in O(log n)!`;
          stopAutoPlay();
        } else if (arr[mid] < target) {
          vizStatus.textContent = `mid=${mid} (${arr[mid]}) < ${target} -> search right [${mid + 1}..${hi}]`;
          lo = mid + 1;
        } else {
          vizStatus.textContent = `mid=${mid} (${arr[mid]}) > ${target} -> search left [${lo}..${mid - 1}]`;
          hi = mid - 1;
        }
      } else {
        if (sortI >= arr.length - 1) {
          done = true;
          vizStatus.textContent = "Array sorted in ascending order!";
          stopAutoPlay();
          renderViz();
          return;
        }
        if (arr[sortJ] > arr[sortJ + 1]) {
          [arr[sortJ], arr[sortJ + 1]] = [arr[sortJ + 1], arr[sortJ]];
          vizStatus.textContent = `Swapped ${arr[sortJ + 1]} and ${arr[sortJ]} (pass ${sortI + 1})`;
        } else {
          vizStatus.textContent = `Compared ${arr[sortJ]} <= ${arr[sortJ + 1]} (pass ${sortI + 1})`;
        }
        sortJ++;
        if (sortJ >= arr.length - 1 - sortI) {
          sortJ = 0;
          sortI++;
          if (sortI >= arr.length - 1) {
            done = true;
            vizStatus.textContent = "Array sorted in ascending order!";
            stopAutoPlay();
          }
        }
      }
      renderViz();
    };

    vizTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        vizTabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        algoMode = tab.dataset.algo || "bsearch";
        resetViz();
      });
    });

    if (vizStepBtn) vizStepBtn.addEventListener("click", stepViz);
    if (vizResetBtn) vizResetBtn.addEventListener("click", resetViz);
    if (vizPlayBtn) {
      vizPlayBtn.addEventListener("click", () => {
        if (playTimer) {
          stopAutoPlay();
        } else {
          if (done) resetViz();
          vizPlayBtn.textContent = "Pause";
          playTimer = setInterval(stepViz, 750);
        }
      });
    }

    resetViz();
  }

  // #5 Interactive Academic Timeline
  const MILESTONE_DATA = {
    ssc: {
      title: "Comilla Shikkha Board Govt. College (2020–2022)",
      body: "Completed SSC in Science with GPA 5.00 / 5.00, building early curiosity in mathematics and computing."
    },
    hsc: {
      title: "Sonar Bangla College (2023–2024)",
      body: "Earned HSC GPA 5.00 (PCM: 585/600, Biology: 180/200). Awarded Best Student of the Year 2024 (SBC), 100% Attendance Honor, District 3rd Place at the 45th National Science Fair, and served as President of Student's Forum 2024."
    },
    ruet: {
      title: "RUET · Dept. of CSE (2024–Present · 2nd Year Even Sem)",
      body: "Pursuing B.Sc. in Computer Science & Engineering (Current CGPA: 3.81; 1st Year Even Sem: 3.95 Excellence Award). Completed Structured Programming, Data Structures, OOP, Discrete Math; now studying Algorithms, Numerical Methods, and Microprocessors."
    },
    future: {
      title: "Future Goal · University Educator & Researcher",
      body: "Preparing for faculty-mentored undergraduate research, thesis publication (ORCID: 0009-0004-1656-6794), graduate study, and a lifelong career teaching and advancing computer science."
    }
  };

  const milestonePanel = document.getElementById("milestone-panel");
  const milestoneBtns = document.querySelectorAll(".ms-btn");
  const renderMilestone = (key) => {
    const item = MILESTONE_DATA[key];
    if (!milestonePanel || !item) return;
    milestonePanel.innerHTML = `<h4>${item.title}</h4><p>${item.body}</p>`;
  };

  if (milestonePanel) {
    renderMilestone("ruet");
    milestoneBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        milestoneBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderMilestone(btn.dataset.ms);
      });
    });
  }

  // #2 Evidence & Certificate Lightbox Gallery
  const lbBackdrop = document.getElementById("lightbox-backdrop");
  const lbClose = document.getElementById("lb-close");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbCaption = document.getElementById("lb-caption");

  const closeLightbox = () => {
    if (lbBackdrop) lbBackdrop.hidden = true;
  };

  document.querySelectorAll(".gallery-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (!lbBackdrop) return;
      if (lbImg) {
        lbImg.src = card.dataset.img || "";
        lbImg.alt = card.dataset.title || "";
      }
      if (lbTitle) lbTitle.textContent = card.dataset.title || "";
      if (lbCaption) lbCaption.textContent = card.dataset.caption || "";
      lbBackdrop.hidden = false;
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbBackdrop) {
    lbBackdrop.addEventListener("click", (e) => {
      if (e.target === lbBackdrop) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lbBackdrop && !lbBackdrop.hidden) {
      closeLightbox();
    }
  });

  // #7 Guiding Principles & Reflections (Replace with faculty/mentor quotes anytime)
  const ENDORSEMENTS_DATA = [
    {
      quote: "Strong foundations come from curiosity, consistent effort, and learning alongside peers who challenge us to grow every day.",
      author: "Sanjid Alam",
      role: "On Continuous Learning · RUET CSE (2nd Year)"
    },
    {
      quote: "Good teaching begins with patience and clarity—turning difficult concepts into intuition that any student can build upon.",
      author: "Sanjid Alam",
      role: "Teaching & Mentorship Philosophy"
    }
  ];

  const endorseQuote = document.getElementById("endorse-quote");
  const endorseAuthor = document.getElementById("endorse-author");
  const endorseRole = document.getElementById("endorse-role");
  const endorsePrev = document.getElementById("endorse-prev");
  const endorseNext = document.getElementById("endorse-next");
  let endorseIdx = 0;

  const renderEndorsement = () => {
    const item = ENDORSEMENTS_DATA[endorseIdx];
    if (!endorseQuote || !item) return;
    endorseQuote.textContent = `"${item.quote}"`;
    if (endorseAuthor) endorseAuthor.textContent = item.author;
    if (endorseRole) endorseRole.textContent = item.role;
  };

  if (endorseQuote) {
    renderEndorsement();
    if (endorsePrev) {
      endorsePrev.addEventListener("click", () => {
        endorseIdx = (endorseIdx - 1 + ENDORSEMENTS_DATA.length) % ENDORSEMENTS_DATA.length;
        renderEndorsement();
      });
    }
    if (endorseNext) {
      endorseNext.addEventListener("click", () => {
        endorseIdx = (endorseIdx + 1) % ENDORSEMENTS_DATA.length;
        renderEndorsement();
      });
    }
  }

  // #10 Visitor Guestbook / Wall of Hellos (Moderated via notes.json)
  const gbForm = document.getElementById("guestbook-form");
  const gbWall = document.getElementById("guestbook-wall");
  const DEFAULT_NOTES = [
    {
      name: "Sanjid Alam",
      role: "Host · RUET CSE (2403057)",
      msg: "Welcome to my academic dossier! Feel free to leave a hello or feedback below."
    }
  ];
  let approvedNotes = DEFAULT_NOTES;

  const escHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const getLocalPendingNotes = () => {
    try {
      const raw = localStorage.getItem("portfolio-guestbook-pending");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  };

  const renderGuestbook = () => {
    if (!gbWall) return;
    // Show local pending notes not yet in approvedNotes, followed by approved notes from notes.json
    const pending = getLocalPendingNotes()
      .filter(
        (p) =>
          !approvedNotes.some(
            (a) => a.name === p.name && a.msg === p.msg
          )
      )
      .map((p) => ({ ...p, pending: true }));

    const allNotes = [...pending, ...approvedNotes];
    gbWall.innerHTML = allNotes
      .slice(0, 8)
      .map(
        (n) => `
        <div class="gb-note">
          <div class="gb-note-top">
            <strong>${escHtml(n.name)}</strong>
            <span>${escHtml(n.role)}</span>
          </div>
          <p>${escHtml(n.msg)}</p>
          ${n.pending ? '<span class="gb-pending-badge">Sent for review (visible to you)</span>' : ""}
        </div>`
      )
      .join("");
  };

  if (gbWall) {
    renderGuestbook();
    const feedUrl = GUESTBOOK_CONFIG.apiUrl
      ? `${GUESTBOOK_CONFIG.apiUrl}?t=${Date.now()}`
      : `notes.json?t=${Date.now()}`;
    fetch(feedUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          approvedNotes = data;
          renderGuestbook();
        }
      })
      .catch(() => {});
  }

  if (gbForm) {
    gbForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("gb-name");
      const roleEl = document.getElementById("gb-role");
      const msgEl = document.getElementById("gb-msg");
      const name = (nameEl?.value || "").trim();
      const role = (roleEl?.value || "").trim();
      const msg = (msgEl?.value || "").trim();
      if (!name || !role || !msg) return;

      if (GUESTBOOK_CONFIG.apiUrl) {
        approvedNotes.unshift({ name, role, msg });
        renderGuestbook();
        gbForm.reset();
        showToast("Note posted live!");
        try {
          await fetch(GUESTBOOK_CONFIG.apiUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain" },
            body: JSON.stringify({ name, role, msg })
          });
        } catch {}
        return;
      }

      const pending = getLocalPendingNotes();
      pending.unshift({ name, role, msg });
      try {
        localStorage.setItem("portfolio-guestbook-pending", JSON.stringify(pending.slice(0, 6)));
      } catch {}
      renderGuestbook();
      gbForm.reset();
      showToast("Note sent to Sanjid! Approved notes appear publicly.");

      const jsonSnippet = JSON.stringify({ name, role, msg }, null, 2);
      try {
        await fetch(VISITOR_GATE_CONFIG.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: `Guestbook Note from ${name} (${role})`,
            _captcha: "false",
            name,
            role,
            message: msg,
            add_to_notes_json: jsonSnippet
          })
        });
      } catch {}
    });
  }

  // Live GitHub Repo & Language Breakdown (with sessionStorage cache + fallback)
  const ghRepoEl = document.getElementById("gh-repo-count");
  const ghFollowersEl = document.getElementById("gh-followers-count");
  const ghBar = document.getElementById("gh-lang-bar");
  const ghLegend = document.getElementById("gh-lang-legend");

  const LANG_COLORS = {
    CSS: "#563d7c",
    HTML: "#e34c26",
    C: "#555555",
    "C++": "#f34b7d",
    Java: "#b07219",
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5"
  };

  const renderGhStats = (stats) => {
    if (ghRepoEl && stats.repos != null) ghRepoEl.textContent = stats.repos;
    if (ghFollowersEl && stats.followers != null) ghFollowersEl.textContent = stats.followers;
    if (!ghBar || !ghLegend || !stats.langs?.length) return;

    const total = stats.langs.reduce((sum, [, count]) => sum + count, 0) || 1;
    ghBar.innerHTML = stats.langs
      .map(([lang, count]) => {
        const pct = ((count / total) * 100).toFixed(1);
        const color = LANG_COLORS[lang] || "#64748b";
        return `<span class="gh-lang-seg" style="width:${pct}%;background:${color}" title="${lang}: ${pct}%"></span>`;
      })
      .join("");

    ghLegend.innerHTML = stats.langs
      .map(([lang, count]) => {
        const pct = ((count / total) * 100).toFixed(0);
        const color = LANG_COLORS[lang] || "#64748b";
        return `<span class="gh-legend-item"><i class="gh-legend-dot" style="background:${color}"></i>${lang} (${pct}%)</span>`;
      })
      .join("");
  };

  // Safe initial fallback from known GitHub profile
  const FALLBACK_GH = {
    repos: 13,
    followers: "—",
    langs: [
      ["CSS", 4],
      ["HTML", 2],
      ["C", 2],
      ["C++", 2],
      ["TypeScript", 1],
      ["Java", 1]
    ]
  };

  if (ghBar) {
    renderGhStats(FALLBACK_GH);
    const cached = sessionStorage.getItem("gh-stats-cache");
    if (cached) {
      try {
        renderGhStats(JSON.parse(cached));
      } catch {}
    } else {
      Promise.all([
        fetch("https://api.github.com/users/sanjid-alam-2403057").then((r) => (r.ok ? r.json() : null)),
        fetch("https://api.github.com/users/sanjid-alam-2403057/repos?per_page=100").then((r) => (r.ok ? r.json() : null))
      ])
        .then(([user, repos]) => {
          if (!user || !Array.isArray(repos)) return;
          const counts = {};
          repos.forEach((r) => {
            if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
          });
          const langs = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
          const stats = {
            repos: user.public_repos ?? FALLBACK_GH.repos,
            followers: user.followers ?? "—",
            langs: langs.length ? langs : FALLBACK_GH.langs
          };
          sessionStorage.setItem("gh-stats-cache", JSON.stringify(stats));
          renderGhStats(stats);
        })
        .catch(() => {});
    }
  }

  // Register Service Worker for instant cached repeat visits
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
