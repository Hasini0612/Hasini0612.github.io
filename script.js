const menuToggle = document.querySelector(".menu-toggle");
const navigationLinks = document.querySelector(".navigation-links");
const navigationTargets = navigationLinks
  ? Array.from(navigationLinks.querySelectorAll('a[href^="#"]'))
      .map((link) => ({ link, section: document.querySelector(link.hash) }))
      .filter((target) => target.section)
      .sort((a,b) => a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
  : [];
let navigationIntent = null;

const setActiveNavigation = (sectionId) => {
  navigationTargets.forEach(({ link, section }) => {
    if (section.id === sectionId) {
      link.setAttribute("aria-current", section.id === "home" ? "page" : "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

const updateNavigationFromScroll = () => {
  if (navigationTargets.length === 0) {
    return;
  }

  if (navigationIntent) {
    setActiveNavigation(navigationIntent);
    return;
  }

  const header = document.querySelector(".site-header");
  const activationPoint = window.scrollY + header.getBoundingClientRect().height + 16;
  let activeSection = document.querySelector("#home");

  navigationTargets.forEach(({ section }) => {
    if (section.getBoundingClientRect().top + window.scrollY <= activationPoint) {
      activeSection = section;
    }
  });

  if (
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 2
  ) {
    activeSection = navigationTargets[navigationTargets.length - 1].section;
  }

  setActiveNavigation(activeSection.id);
};

if (navigationTargets.length > 0) {
  let scrollUpdateScheduled = false;
  const scheduleNavigationUpdate = () => {
    if (!scrollUpdateScheduled) {
      scrollUpdateScheduled = true;
      window.requestAnimationFrame(() => {
        updateNavigationFromScroll();
        scrollUpdateScheduled = false;
      });
    }
  };

  let scrollIntentTimer = null;
  const clearNavigationIntent = () => {
    if (scrollIntentTimer) {
      window.clearTimeout(scrollIntentTimer);
      scrollIntentTimer = null;
    }
    if (navigationIntent) {
      navigationIntent = null;
      scheduleNavigationUpdate();
    }
  };

  document.addEventListener("click", (event) => {
    if (event.target instanceof Element) {
      const link = event.target.closest('a[href^="#"]');
      const target =
        link &&
        navigationTargets.find(({ section }) => section.id === link.hash.slice(1));
      if (target) {
        navigationIntent = target.section.id;
        setActiveNavigation(target.section.id);
        if (scrollIntentTimer) {
          window.clearTimeout(scrollIntentTimer);
        }
        scrollIntentTimer = window.setTimeout(clearNavigationIntent, 800);
      }
    }
  });

  window.addEventListener("hashchange", () => {
    const target = navigationTargets.find(
      ({ section }) => section.id === window.location.hash.slice(1),
    );
    if (target) {
      setActiveNavigation(target.section.id);
    }
    scheduleNavigationUpdate();
  });

  if ("onscrollend" in window) {
    window.addEventListener("scrollend", clearNavigationIntent, { passive: true });
  }

  window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("resize", scheduleNavigationUpdate);
  window.addEventListener("wheel", clearNavigationIntent, { passive: true });
  window.addEventListener("touchstart", clearNavigationIntent, { passive: true });
  window.addEventListener("pointerdown", clearNavigationIntent);
  document.addEventListener("keydown", (event) => {
    if (["ArrowDown", "ArrowUp", "End", "Home", "PageDown", "PageUp", " "].includes(event.key)) {
      clearNavigationIntent();
    }
  });

  const initialTarget = navigationTargets.find(
    ({ section }) => section.id === window.location.hash.slice(1),
  );
  setActiveNavigation(initialTarget ? initialTarget.section.id : "home");
  scheduleNavigationUpdate();
}

if (menuToggle && navigationLinks) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navigationLinks.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute(
      "aria-label",
      isExpanded ? "Open navigation menu" : "Close navigation menu",
    );
    navigationLinks.classList.toggle("is-open", !isExpanded);
  });

  navigationLinks.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      menuToggle.getAttribute("aria-expanded") === "true" &&
      event.target instanceof Node &&
      !menuToggle.contains(event.target) &&
      !navigationLinks.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 800) {
      closeMenu();
    }
  });
}

const revealItems = document.querySelectorAll(
  ".about-section [data-reveal], .education-section [data-reveal], .skills-section [data-reveal], .projects-section [data-reveal], .tools-section [data-reveal]",
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (
  revealItems.length > 0 &&
  "IntersectionObserver" in window &&
  !prefersReducedMotion.matches
) {
  document.documentElement.classList.add("reveal-ready");

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -24px 0px" },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const themeToggle = document.querySelector(".theme-toggle");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const setTheme = (theme, persist = false) => {
  document.documentElement.dataset.theme = theme;
  const themeLabel = themeToggle?.querySelector(".theme-label");
  if (themeLabel) themeLabel.textContent = theme === "light" ? "Light" : "Dark";
  themeToggle?.setAttribute("aria-pressed", String(theme === "light"));
  themeToggle?.setAttribute(
    "aria-label",
    `Switch to ${theme === "dark" ? "light" : "dark"} theme`,
  );

  if (themeColorMeta) {
    themeColorMeta.content = theme === "light" ? "#f4f7fb" : "#0B1120";
  }

  if (persist) {
    try {
      window.localStorage.setItem("hasini-portfolio-theme", theme);
    } catch (error) {
      console.warn("The selected theme could not be saved in this browser.", error);
    }
  }
};

if (themeToggle) {
  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("hasini-portfolio-theme");
  } catch (error) {
    console.warn("The saved theme preference could not be read.", error);
  }

  setTheme(savedTheme === "light" ? "light" : "dark");
  themeToggle.addEventListener("click", () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme, true);
  });
}

const projectCards = Array.from(document.querySelectorAll(".project-card"));
const projectFilters = Array.from(document.querySelectorAll(".project-filter"));
const projectFilterEmptyState = document.querySelector("#project-filter-empty");
const projectFilterStatus = document.querySelector("#project-filter-status");

if (projectFilters.length > 0) {
  projectFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedCategory = filterButton.dataset.filter;

      projectFilters.forEach((button) => {
        const isSelected = button === filterButton;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });

      let visibleProjectCount = 0;
      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(/\s+/);
        const isVisible =
          selectedCategory === "all" || categories.includes(selectedCategory);
        card.hidden = !isVisible;

        if (isVisible) {
          visibleProjectCount += 1;
          card.classList.remove("filter-enter");
          void card.offsetWidth;
          card.classList.add("filter-enter");
        }
      });

      if (projectFilterEmptyState) {
        projectFilterEmptyState.hidden = visibleProjectCount > 0;
      }

      if (projectFilterStatus) {
        const label = filterButton.textContent.trim();
        projectFilterStatus.textContent =
          selectedCategory === "all"
            ? `Showing all ${visibleProjectCount} projects.`
            : `Showing ${visibleProjectCount} ${visibleProjectCount === 1 ? "project" : "projects"} in ${label}.`;
      }
    });
  });
}

const getSecureDemoUrl = (value) => {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password ||
      url.hostname === "github.com" ||
      url.hostname === "www.github.com"
    ) {
      console.warn("A project demo URL was ignored because it is not a valid HTTPS demo URL.");
      return null;
    }
    return url.href;
  } catch (error) {
    console.warn("A project demo URL was ignored because it could not be parsed.", error);
    return null;
  }
};

projectCards.forEach((card) => {
  const projectContent = card.querySelector(".project-card-content");
  const repositoryLink = card.querySelector(".project-source-link");
  const demoUrl = getSecureDemoUrl(card.dataset.demoUrl);
  const screenshotTemplate = card.querySelector(".project-gallery-additional");
  const hasProjectScreenshots = Boolean(
    screenshotTemplate?.content.querySelector("img"),
  );

  if (!projectContent || (!repositoryLink && !demoUrl && !hasProjectScreenshots)) {
    return;
  }

  const actions = document.createElement("div");
  actions.className = "project-actions";
  if (repositoryLink && hasProjectScreenshots) {
    actions.classList.add("project-actions-with-preview");
  }

  if (repositoryLink) {
    repositoryLink.replaceWith(actions);
    actions.append(repositoryLink);
  } else {
    projectContent.append(actions);
  }

  if (demoUrl) {
    const demoLink = document.createElement("a");
    demoLink.className = "project-source-link project-demo-link";
    demoLink.href = demoUrl;
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    demoLink.setAttribute(
      "aria-label",
      `Open the live demo for ${card.querySelector("h3")?.textContent || "project"} (opens in a new tab)`,
    );
    demoLink.textContent = "Live Demo ↗";
    actions.append(demoLink);
  }

  if (hasProjectScreenshots) {
    const previewButton = document.createElement("button");
    previewButton.type = "button";
    previewButton.className = "project-source-link project-preview-button";
    previewButton.dataset.galleryOpen = "";
    previewButton.setAttribute(
      "aria-label",
      `Open ${card.querySelector("h3")?.textContent || "project"} preview gallery`,
    );

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");
    icon.setAttribute("stroke-width", "1.7");
    icon.setAttribute("aria-hidden", "true");
    const imageFrame = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    imageFrame.setAttribute("x", "3");
    imageFrame.setAttribute("y", "3");
    imageFrame.setAttribute("width", "18");
    imageFrame.setAttribute("height", "18");
    imageFrame.setAttribute("rx", "3");
    const imagePoint = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    imagePoint.setAttribute("cx", "8.5");
    imagePoint.setAttribute("cy", "8.5");
    imagePoint.setAttribute("r", "1.5");
    const imageLandscape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    imageLandscape.setAttribute("d", "m21 15-5-5L5 21");
    icon.append(imageFrame, imagePoint, imageLandscape);

    const label = document.createElement("span");
    label.textContent = "View Gallery";
    previewButton.append(icon, label);
    actions.append(previewButton);
  }
});

const galleryDialog = document.querySelector(".project-gallery-dialog");

if (galleryDialog instanceof HTMLDialogElement) {
  const galleryTitle = galleryDialog.querySelector("#gallery-dialog-title");
  const galleryHelp = galleryDialog.querySelector("#gallery-dialog-help");
  const galleryFigure = galleryDialog.querySelector(".gallery-figure");
  const galleryImage = galleryDialog.querySelector(".gallery-image");
  const galleryCaption = galleryDialog.querySelector(".gallery-caption");
  const galleryPosition = galleryDialog.querySelector(".gallery-position");
  const previousButton = galleryDialog.querySelector(".gallery-previous");
  const nextButton = galleryDialog.querySelector(".gallery-next");
  const closeButton = galleryDialog.querySelector(".gallery-close");
  let activeGallery = [];
  let activeImageIndex = 0;
  let lastGalleryTrigger = null;
  let galleryLoadToken = 0;
  const projectScreenshots = new WeakMap();

  const showGalleryImage = (index) => {
    activeImageIndex = (index + activeGallery.length) % activeGallery.length;
    const image = activeGallery[activeImageIndex];
    const token = ++galleryLoadToken;

    galleryFigure?.classList.add("is-loading");
    galleryImage.width = image.width;
    galleryImage.height = image.height;
    galleryImage.alt = image.alt;
    galleryImage.decoding = "async";
    if (image.srcset) {
      galleryImage.srcset = image.srcset;
      galleryImage.sizes = image.gallerySizes || image.sizes;
    } else {
      galleryImage.removeAttribute("srcset");
      galleryImage.removeAttribute("sizes");
    }
    galleryImage.src = image.src;
    galleryCaption.textContent = image.caption;
    galleryPosition.textContent = `${activeImageIndex + 1} of ${activeGallery.length}`;
    previousButton.disabled = activeGallery.length < 2;
    nextButton.disabled = activeGallery.length < 2;

    const clearLoading = () => {
      if (token === galleryLoadToken) {
        galleryFigure?.classList.remove("is-loading");
      }
    };

    if (galleryImage.complete) {
      clearLoading();
    } else {
      galleryImage.addEventListener("load", clearLoading, { once: true });
      galleryImage.addEventListener("error", clearLoading, { once: true });
    }
  };

  const openProjectGallery = (card, images, startIndex, trigger) => {
    if (images.length === 0) {
      return;
    }

    lastGalleryTrigger = trigger instanceof HTMLElement ? trigger : document.activeElement;
    activeGallery = images;
    activeImageIndex = startIndex;
    galleryTitle.textContent = card.querySelector("h3")?.textContent || "Project gallery";
    galleryHelp.textContent =
      "Use the arrow buttons or Left and Right keys to browse screenshots.";
    showGalleryImage(startIndex);
    galleryDialog.showModal();
    closeButton.focus();
  };

  const validateScreenshotSource = (source, folder) => {
    const src = source.getAttribute("src")?.trim();
    const srcset = source.getAttribute("srcset")?.trim() || "";
    const sizes = source.getAttribute("sizes")?.trim() || "";
    const alt = source.alt.trim();
    const caption = source.dataset.caption?.trim();
    const width = Number(source.getAttribute("width"));
    const height = Number(source.getAttribute("height"));

    if (
      !folder ||
      !src?.startsWith(`${folder}/`) ||
      !alt ||
      !caption ||
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width <= 0 ||
      height <= 0
    ) {
      console.warn(
        "A project screenshot needs a local source, alt text, and a caption.",
        src || "(missing source)",
      );
      return null;
    }

    return {
      src,
      srcset,
      sizes,
      width,
      height,
      gallerySizes: "(max-width: 700px) calc(100vw - 120px), 850px",
      alt,
      caption,
    };
  };

  const getProjectScreenshots = (card) => {
    if (projectScreenshots.has(card)) {
      return projectScreenshots.get(card);
    }

    const template = card.querySelector(".project-gallery-additional");
    const sources = Array.from(template?.content.querySelectorAll("img") || []);
    const folder = card.dataset.screenshotFolder;
    const screenshots = sources
      .map((source) => validateScreenshotSource(source, folder))
      .filter(Boolean);

    projectScreenshots.set(card, screenshots);
    return screenshots;
  };

  document.querySelectorAll(".project-preview-button[data-gallery-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".project-card");

      if (!card) {
        return;
      }

      const screenshots = getProjectScreenshots(card);
      if (screenshots.length === 0) {
        return;
      }

      openProjectGallery(card, screenshots, 0, trigger);
    });
  });

  galleryDialog.addEventListener("close", () => {
    if (lastGalleryTrigger instanceof HTMLElement && lastGalleryTrigger.isConnected) {
      lastGalleryTrigger.focus();
    }
    lastGalleryTrigger = null;
  });

  previousButton.addEventListener("click", () => showGalleryImage(activeImageIndex - 1));
  nextButton.addEventListener("click", () => showGalleryImage(activeImageIndex + 1));
  closeButton.addEventListener("click", () => galleryDialog.close());

  galleryDialog.addEventListener("click", (event) => {
    if (event.target === galleryDialog) {
      galleryDialog.close();
    }
  });

  galleryDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      galleryDialog.close();
      return;
    }
    if (activeGallery.length < 2) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showGalleryImage(activeImageIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showGalleryImage(activeImageIndex + 1);
    }
  });
}

const contactForm = document.querySelector(".contact-form");
const contactFormPanel = document.querySelector(".contact-form-panel");

const isValidFormspreeEndpoint = (value) => {
  if (!value) {
    return false;
  }

  try {
    const endpoint = new URL(value);
    return (
      endpoint.protocol === "https:" &&
      endpoint.hostname === "formspree.io" &&
      /^\/f\/[A-Za-z0-9]+$/.test(endpoint.pathname)
    );
  } catch (error) {
    return false;
  }
};

if (contactForm instanceof HTMLFormElement) {
  const formStatus = contactForm.querySelector(".contact-form-status");
  const submitButton = contactForm.querySelector(".contact-form-submit");
  const initialButtonText = submitButton.textContent;

  if (
    contactFormPanel &&
    isValidFormspreeEndpoint(contactForm.dataset.formspreeEndpoint?.trim())
  ) {
    contactFormPanel.hidden = false;
  }

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    formStatus.textContent = "";
    if (contactForm.elements._gotcha?.value) return;

    if (!contactForm.reportValidity()) {
      return;
    }

    const endpointValue = contactForm.dataset.formspreeEndpoint?.trim();
    if (!endpointValue) {
      formStatus.textContent =
        "Message not sent: configure a Formspree endpoint in the contact form before accepting submissions.";
      return;
    }

    let endpoint;
    try {
      endpoint = new URL(endpointValue);
    } catch (error) {
      formStatus.textContent =
        "Message not sent: the configured Formspree endpoint is invalid.";
      return;
    }

    if (
      endpoint.protocol !== "https:" ||
      endpoint.hostname !== "formspree.io" ||
      !/^\/f\/[A-Za-z0-9]+$/.test(endpoint.pathname)
    ) {
      formStatus.textContent =
        "Message not sent: use a valid HTTPS Formspree endpoint in the form configuration.";
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    contactForm.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(endpoint.href, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Contact form request failed with status ${response.status}.`);
      }

      contactForm.reset();
      formStatus.textContent = "Your message was sent successfully.";
    } catch (error) {
      console.error("The contact form could not send the message.", error);
      formStatus.textContent =
        "We couldn't send your message. Please try again later or use the email link.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = initialButtonText;
      contactForm.removeAttribute("aria-busy");
    }
  });
}

// Animate statistics once, respecting reduced motion.
const stats = document.querySelector('.stats-section');
if (stats && 'IntersectionObserver' in window && !prefersReducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    stats.querySelectorAll('.stat-count').forEach(el => {
      const target = Number(el.dataset.count), suffix = el.dataset.suffix || '';
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now-start)/850);
        el.textContent = Math.round(target * (1-Math.pow(1-progress,3))) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, {threshold: 0.2});
  observer.observe(stats);
}

// Gallery banners and progressive project display.
projectCards.forEach(card => {
 const banner=card.querySelector('.project-preview'); const trigger=card.querySelector('.project-preview-button');
 if(!banner || !trigger) return;
 banner.setAttribute('role','button'); banner.tabIndex=0; banner.setAttribute('aria-label','View gallery: '+card.querySelector('h3').textContent);
 banner.addEventListener('click',()=>trigger.click());
 banner.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trigger.click();}});
});
const more=document.querySelector('#show-more-projects');
let expanded=false;
function updateMore(){
 const all=document.querySelector('.project-filter.is-active')?.dataset.filter==='all';
 if(!more)return; more.parentElement.hidden=!all;
 if(all)projectCards.forEach((card,i)=>card.hidden=!expanded&&i>=6);
 more.textContent=expanded?'Show Fewer Projects':'Show More Projects';more.setAttribute('aria-expanded',String(expanded));
}
more?.addEventListener('click',()=>{expanded=!expanded;updateMore();});
projectFilters.forEach(b=>b.addEventListener('click',updateMore));
function revealLinkedProject(hash){if(!hash.startsWith('#project-'))return;const card=document.getElementById(hash.slice(1));if(!card?.classList.contains('project-card'))return;expanded=true;document.querySelector('.project-filter[data-filter="all"]')?.click();card.hidden=false;requestAnimationFrame(()=>card.scrollIntoView({block:'start'}));}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#project-"]');if(a){e.preventDefault();history.pushState(null,'',a.hash);revealLinkedProject(a.hash);}});
window.addEventListener('hashchange',()=>revealLinkedProject(location.hash));
updateMore();revealLinkedProject(location.hash);

// Lightweight decorative stars; never intercept pointer input.
const starField = document.querySelector('.star-field');
if (starField) {
  const fragment = document.createDocumentFragment();
  const count = window.matchMedia('(max-width: 600px)').matches ? 80 : 180;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('i');
    const size = .8 + Math.random() * 1.5;
    Object.assign(star.style, {left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, width: `${size}px`, height: `${size}px`, animationDelay: `${-Math.random()*3}s`});
    fragment.appendChild(star);
  }
  starField.appendChild(fragment);
}
