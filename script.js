const menuToggle = document.querySelector(".menu-toggle");
const navigationLinks = document.querySelector(".navigation-links");
const typingText = document.querySelector(".typing-text");
const navigationTargets = navigationLinks
  ? Array.from(navigationLinks.querySelectorAll('a[href^="#"]'))
      .map((link) => ({ link, section: document.querySelector(link.hash) }))
      .filter((target) => target.section)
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
  let activeSection = navigationTargets[0].section;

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

  const clearNavigationIntent = () => {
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

if (typingText) {
  const roles = [
    "an Aspiring Software Developer",
    "a Mobile & Web Development Enthusiast",
    "a Data Analytics Enthusiast",
    "a Creative Designer",
  ];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!reduceMotion.matches) {
    let roleIndex = 0;
    let characterIndex = roles[roleIndex].length;
    let deleting = true;

    const typeNext = () => {
      const currentRole = roles[roleIndex];
      typingText.textContent = currentRole.slice(0, characterIndex);

      if (deleting) {
        characterIndex -= 1;
        if (characterIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          window.setTimeout(typeNext, 350);
          return;
        }
      } else {
        characterIndex += 1;
        if (characterIndex > roles[roleIndex].length) {
          characterIndex = roles[roleIndex].length;
          deleting = true;
          window.setTimeout(typeNext, 1500);
          return;
        }
      }

      window.setTimeout(typeNext, deleting ? 38 : 65);
    };

    window.setTimeout(typeNext, 1800);
  }
}

const revealItems = document.querySelectorAll(
  ".about-section [data-reveal], .education-section [data-reveal], .skills-section [data-reveal], .tools-section [data-reveal], .projects-section [data-reveal]",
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

const statsSection = document.querySelector(".stats-section");

if (statsSection) {
  const statCounters = Array.from(statsSection.querySelectorAll(".stat-count"));
  const showFinalStats = () => {
    statCounters.forEach((counter) => {
      counter.textContent = counter.dataset.count;
    });
  };

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    showFinalStats();
  } else {
    const animateStats = () => {
      const duration = 1100;

      statCounters.forEach((counter) => {
        const target = Number(counter.dataset.count);
        const startTime = performance.now();

        const updateCounter = (currentTime) => {
          const progress = Math.min((currentTime - startTime) / duration, 1);
          const easedProgress = 1 - (1 - progress) ** 3;
          counter.textContent = String(Math.round(target * easedProgress));

          if (progress < 1) {
            window.requestAnimationFrame(updateCounter);
          }
        };

        window.requestAnimationFrame(updateCounter);
      });
    };

    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          animateStats();
        }
      },
      { threshold: 0.25 },
    );

    statsObserver.observe(statsSection);
  }
}

const themeToggle = document.querySelector(".theme-toggle");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const setTheme = (theme, persist = false) => {
  document.documentElement.dataset.theme = theme;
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

if (projectFilters.length > 0) {
  projectFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedCategory = filterButton.dataset.filter;

      projectFilters.forEach((button) => {
        const isSelected = button === filterButton;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(/\s+/);
        const isVisible =
          selectedCategory === "all" || categories.includes(selectedCategory);
        card.hidden = !isVisible;

        if (isVisible) {
          card.classList.remove("filter-enter");
          void card.offsetWidth;
          card.classList.add("filter-enter");
        }
      });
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
    label.textContent = "Project Preview";
    previewButton.append(icon, label);
    actions.append(previewButton);
  }
});

const galleryDialog = document.querySelector(".project-gallery-dialog");

if (galleryDialog instanceof HTMLDialogElement) {
  const galleryTitle = galleryDialog.querySelector("#gallery-dialog-title");
  const galleryHelp = galleryDialog.querySelector("#gallery-dialog-help");
  const galleryImage = galleryDialog.querySelector(".gallery-image");
  const galleryCaption = galleryDialog.querySelector(".gallery-caption");
  const galleryPosition = galleryDialog.querySelector(".gallery-position");
  const previousButton = galleryDialog.querySelector(".gallery-previous");
  const nextButton = galleryDialog.querySelector(".gallery-next");
  const closeButton = galleryDialog.querySelector(".gallery-close");
  let activeGallery = [];
  let activeImageIndex = 0;
  const projectScreenshots = new WeakMap();

  const showGalleryImage = (index) => {
    activeImageIndex = (index + activeGallery.length) % activeGallery.length;
    const image = activeGallery[activeImageIndex];
    galleryImage.src = image.src;
    galleryImage.srcset = image.srcset;
    galleryImage.sizes = image.gallerySizes || image.sizes;
    galleryImage.alt = image.alt;
    galleryCaption.textContent = image.caption;
    galleryPosition.textContent = `${activeImageIndex + 1} of ${activeGallery.length}`;
    previousButton.disabled = activeGallery.length < 2;
    nextButton.disabled = activeGallery.length < 2;
  };

  const openProjectGallery = (card, images, startIndex) => {
    if (images.length === 0) {
      return;
    }

    activeGallery = images;
    activeImageIndex = startIndex;
    galleryTitle.textContent = card.querySelector("h3")?.textContent || "Project gallery";
    galleryHelp.textContent =
      "The first image is an illustrative banner, followed by project screenshots.";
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

    if (
      !folder ||
      !src?.startsWith(`${folder}/`) ||
      !alt ||
      !caption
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
      const mainImage = card?.querySelector(".project-preview-image");

      if (!card || !mainImage) {
        return;
      }

      const screenshots = getProjectScreenshots(card);
      if (screenshots.length === 0) {
        return;
      }

      const banner = {
        src: mainImage.getAttribute("src") || mainImage.src,
        srcset: mainImage.getAttribute("srcset") || "",
        sizes: mainImage.getAttribute("sizes") || "",
        gallerySizes: "(max-width: 700px) calc(100vw - 120px), 850px",
        alt: mainImage.alt,
        caption: "Illustrative project banner, not an application screenshot.",
      };
      openProjectGallery(card, [banner, ...screenshots], 0);
    });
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

const whatsappLink = document.querySelector("[data-whatsapp-link]");
const whatsappSetup = document.querySelector("[data-whatsapp-setup]");

if (whatsappLink) {
  const phoneNumber = (whatsappLink.dataset.whatsappNumber || "").replace(/\D/g, "");
  if (/^\d{8,15}$/.test(phoneNumber)) {
    const message = whatsappLink.dataset.whatsappMessage?.trim();
    const messageQuery = message ? `?text=${encodeURIComponent(message)}` : "";
    whatsappLink.href = `https://wa.me/${phoneNumber}${messageQuery}`;
    whatsappLink.hidden = false;
    if (whatsappSetup) {
      whatsappSetup.hidden = true;
    }
  }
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
    formStatus.textContent = "";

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
