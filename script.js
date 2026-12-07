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
    if (event.key === "Escape") {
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
  ".about-section [data-reveal], .education-section [data-reveal], .skills-section [data-reveal], .projects-section [data-reveal]",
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
