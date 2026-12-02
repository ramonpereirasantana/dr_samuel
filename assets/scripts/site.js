function initializeNavigation() {
  const header = document.querySelector("#header");
  const menu = document.querySelector("#menu");
  const services = header.querySelector(".nav-services");

  function closeMenu() {
    header.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menu");
    services.open = false;
    document.body.style.overflow = "";
  }

  menu.addEventListener("click", () => {
    const isOpen = !header.classList.contains("open");
    closeMenu();
    if (!isOpen) return;
    header.classList.add("open");
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", "Fechar menu");
    document.body.style.overflow = "hidden";
  });

  header.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) closeMenu();
    else if (!services.contains(event.target)) services.open = false;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (services.open) {
      services.open = false;
      services.querySelector("summary").focus();
    } else if (header.classList.contains("open")) {
      closeMenu();
      menu.focus();
    }
  });

  header.addEventListener("focusout", (event) => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1050) closeMenu();
  });
}

function initializeReveals() {
  const items = document.querySelectorAll("[data-reveal], [data-pediatric]");
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );
  items.forEach((item) => observer.observe(item));
}

function initializePediatricMotion() {
  const section = document.querySelector("[data-pediatric]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!section) return;
  let framePending = false;

  function update() {
    framePending = false;
    if (reducedMotion.matches) return;
    const rect = section.getBoundingClientRect();
    const range = window.innerHeight + rect.height;
    const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / range));
    section.style.setProperty("--pediatric-photo-y", `${(progress - 0.5) * -34}px`);
    section.style.setProperty("--pediatric-photo-scale", `${0.94 + progress * 0.055}`);
    section.style.setProperty("--pediatric-orbit-scale", `${0.9 + progress * 0.18}`);
  }

  function scheduleUpdate() {
    if (framePending || reducedMotion.matches) return;
    framePending = true;
    window.requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  reducedMotion.addEventListener("change", scheduleUpdate);
}

function initializeBooking() {
  const form = document.querySelector("#bookingForm");
  const service = form.elements.service;
  const clinicalFields = form.querySelector("#clinicalFields");

  function updateService() {
    const hasClinicalFields = ["osteopatia", "pediatrica"].includes(service.value);
    clinicalFields.hidden = !hasClinicalFields;
    clinicalFields.disabled = !hasClinicalFields;
  }

  service.addEventListener("change", updateService);
  form.addEventListener("reset", () => window.requestAnimationFrame(updateService));
  document.querySelectorAll("[data-booking-service]").forEach((link) => {
    link.addEventListener("click", () => {
      service.value = link.dataset.bookingService;
      updateService();
    });
  });
  updateService();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const serviceLabel = service.selectedOptions[0].textContent.trim();
    const lines = [
      "Olá, Dr. Samuel Henrique. Gostaria de agendar uma avaliação.",
      "",
      `Atendimento: ${serviceLabel}`,
      `Nome: ${data.get("name").trim()}`,
    ];
    const optionalFields = [
      ["phone", "WhatsApp"],
      ["pain", "Principal queixa"],
      ["time", "Há quanto tempo"],
      ["message", "Observação"],
    ];
    optionalFields.forEach(([field, label]) => {
      const value = data.get(field)?.trim();
      if (value) lines.push(`${label}: ${value}`);
    });

    const url = `https://wa.me/5544991572172?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });
}

initializeNavigation();
initializeReveals();
initializePediatricMotion();
initializeBooking();
