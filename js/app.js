(async function () {
  const FALLBACK_CONFIG = {
    empresa: "Multiservicios RFA",
    telefono: "948616782",
    whatsapp: "56978599788",
    correo: "mserv.eirl@gmail.com",
    cobertura: "Región Metropolitana y alrededores",
    horario: "Lunes a sábado · 08:00 a 19:00 hrs",
    mostrar_banner_ejemplo: false,
    hero: {
      badge: "Atención residencial, comercial e industrial",
      titulo_principal: "Multiservicios",
      acento: "RFA",
      bajada: "Electricidad SEC Clase D, gasfitería, termografía, climatización, construcción, CCTV y mantención técnica con respaldo."
    },
    estadisticas: [
      { valor: "SEC D", etiqueta: "Instalación eléctrica" },
      { valor: "24/7", etiqueta: "Coordinación WhatsApp" },
      { valor: "RM", etiqueta: "Cobertura en Santiago" },
      { valor: "Garantía", etiqueta: "Respaldo por escrito" }
    ],
    areas: [
      { id: "electricidad", nombre: "Electricidad SEC", detalle: "Tableros, circuitos, diagnósticos y normativas" },
      { id: "gasfiteria", nombre: "Gasfitería y termografía", detalle: "Detección no invasiva, matrices y calefont" },
      { id: "cctv", nombre: "CCTV y soporte TI", detalle: "Cámaras, control de acceso y redes" },
      { id: "construccion", nombre: "Construcción y mantención", detalle: "Metalcon, estructuras, edificios y comunidades" }
    ],
    servicios: [
      { area: "electricidad", titulo: "Electricidad y tableros", descripcion: "Instalaciones, recambios de protecciones, canalizaciones y revisiones técnicas." },
      { area: "gasfiteria", titulo: "Gasfitería y termografía", descripcion: "Ubicación de filtraciones sin romper de más, grifería y redes de agua." },
      { area: "cctv", titulo: "CCTV y seguridad", descripcion: "Instalación y mantención de cámaras, DVR/NVR y citofonía." },
      { area: "construccion", titulo: "Mantención de edificios", descripcion: "Soporte técnico para comunidades, salas de bombas y reparaciones menores." }
    ],
    proceso: [
      { paso: "01", titulo: "Diagnóstico", descripcion: "Revisamos el requerimiento y coordinamos visita o evaluación técnica." },
      { paso: "02", titulo: "Presupuesto claro", descripcion: "Detalle transparente de materiales, plazos y condiciones." },
      { paso: "03", titulo: "Ejecución y cierre", descripcion: "Trabajo ordenado, pruebas de funcionamiento y comprobante." }
    ],
    preguntas: [
      { q: "¿Atienden comunidades y edificios?", a: "Sí, trabajamos con administraciones, locales comerciales y hogares en la Región Metropolitana." },
      { q: "¿Cómo se agenda una cotización?", a: "Completa el formulario para abrir WhatsApp con el resumen o escríbenos directo al +56978599788." }
    ]
  };

  function buildWaUrl(phone, text) {
    const clean = String(phone || "56978599788").replace(/\D+/g, "");
    const q = text ? `?text=${encodeURIComponent(text)}` : "";
    return `https://wa.me/${clean}${q}`;
  }

  let cfg = FALLBACK_CONFIG;
  try {
    const res = await fetch("./data/config.json", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const company = json.empresa && typeof json.empresa === "object"
        ? json.empresa
        : {};
      cfg = {
        ...FALLBACK_CONFIG,
        ...json,
        empresa: company.nombre || (typeof json.empresa === "string" ? json.empresa : FALLBACK_CONFIG.empresa),
        telefono: company.telefono_visible
          ? company.telefono_visible.replace(/\D+/g, "").replace(/^56/, "")
          : (json.telefono || FALLBACK_CONFIG.telefono),
        whatsapp: company.whatsapp || json.whatsapp || FALLBACK_CONFIG.whatsapp,
        correo: company.correo || json.correo || FALLBACK_CONFIG.correo,
        cobertura: company.cobertura || json.cobertura || FALLBACK_CONFIG.cobertura,
        horario: company.horario || json.horario || FALLBACK_CONFIG.horario,
        mostrar_banner_ejemplo: company.aviso_datos_ejemplo === undefined
          ? (json.mostrar_banner_ejemplo ?? FALLBACK_CONFIG.mostrar_banner_ejemplo)
          : company.aviso_datos_ejemplo,
        hero: {
          badge: company.badge_hero || json.hero?.badge || FALLBACK_CONFIG.hero.badge,
          titulo_principal: json.hero?.titulo_principal || FALLBACK_CONFIG.hero.titulo_principal,
          acento: json.hero?.acento || FALLBACK_CONFIG.hero.acento,
          bajada: company.descripcion || json.hero?.bajada || FALLBACK_CONFIG.hero.bajada
        },
        estadisticas: Array.isArray(json.estadisticas)
          ? json.estadisticas
          : FALLBACK_CONFIG.estadisticas,
        areas: Array.isArray(json.servicios)
          ? json.servicios.map((service) => ({
              id: service.id || service.area,
              nombre: service.titulo,
              detalle: service.resumen || ""
            }))
          : (json.areas || FALLBACK_CONFIG.areas),
        servicios: Array.isArray(json.servicios)
          ? json.servicios.map((service) => ({
              area: service.id || service.area,
              titulo: service.titulo,
              descripcion: service.resumen || service.descripcion || ""
            }))
          : (json.servicios || FALLBACK_CONFIG.servicios),
        proceso: Array.isArray(json.proceso)
          ? json.proceso
          : FALLBACK_CONFIG.proceso,
        preguntas: Array.isArray(json.preguntas_frecuentes)
          ? json.preguntas_frecuentes.map((item) => ({
              q: item.pregunta || item.q,
              a: item.respuesta || item.a
            }))
          : (json.preguntas || FALLBACK_CONFIG.preguntas)
      };
    }
  } catch (_) {}

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };

  setText("nav-brand-name", cfg.empresa);
  setText("hero-badge", cfg.hero && cfg.hero.badge);
  setText("hero-title-main", cfg.hero && cfg.hero.titulo_principal);
  setText("hero-title-accent", cfg.hero && cfg.hero.acento);
  setText("hero-lead", cfg.hero && cfg.hero.bajada);
  setText("contact-phone", `${cfg.telefono} / +${String(cfg.whatsapp || "").replace(/\D+/g, "")}`);
  setText("contact-email", cfg.correo);
  setText("contact-coverage", cfg.cobertura);
  setText("contact-hours", cfg.horario);
  setText("order-contact-phone", `+${String(cfg.whatsapp || "").replace(/\D+/g, "")}`);

  const waBase = buildWaUrl(cfg.whatsapp, `Hola ${cfg.empresa}, necesito cotizar un servicio técnico.`);
  ["hero-wa-btn", "contact-wa-btn", "order-wa-btn", "wa-float"].forEach((id) => {
    const a = document.getElementById(id);
    if (a) a.href = waBase;
  });

  const banner = document.getElementById("sample-banner");
  if (banner && !cfg.mostrar_banner_ejemplo) banner.classList.add("hidden");

  const quickAreas = document.getElementById("quick-areas");
  const serviceSelects = ["f-servicio", "ot-servicio"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (quickAreas && Array.isArray(cfg.areas)) {
    quickAreas.replaceChildren();
    cfg.areas.forEach((area) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-area-btn";
      btn.dataset.area = area.id;
      const name = document.createElement("strong");
      name.textContent = area.nombre;
      const detail = document.createElement("span");
      detail.textContent = area.detalle || "";
      btn.append(name, detail);
      btn.addEventListener("click", () => {
        const service = cfg.servicios.find((item) => item.area === area.id);
        serviceSelects.forEach((select) => {
          if (service) select.value = service.titulo;
        });
        document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
      });
      quickAreas.append(btn);
    });
  }

  if (Array.isArray(cfg.servicios)) {
    serviceSelects.forEach((select) => {
      cfg.servicios.forEach((service) => {
        const option = document.createElement("option");
        option.value = service.titulo;
        option.textContent = service.titulo;
        select.append(option);
      });
    });
  }

  const requestedService = new URLSearchParams(window.location.search).get("servicio");
  if (requestedService) {
    const requested = cfg.servicios.find((service) => service.area === requestedService);
    serviceSelects.forEach((select) => {
      if (requested) select.value = requested.titulo;
    });
  }

  const statsGrid = document.getElementById("stats-grid");
  if (statsGrid && Array.isArray(cfg.estadisticas)) {
    statsGrid.replaceChildren();
    cfg.estadisticas.forEach((stat) => {
      const item = document.createElement("div");
      item.className = "stat-item";
      const value = document.createElement("strong");
      value.textContent = stat.valor;
      const label = document.createElement("span");
      label.textContent = stat.etiqueta;
      item.append(value, label);
      statsGrid.append(item);
    });
  }

  const filterBar = document.getElementById("filter-bar");
  const servicesGrid = document.getElementById("services-grid");
  const renderServices = (areaFilter) => {
    if (!servicesGrid || !Array.isArray(cfg.servicios)) return;
    const list = areaFilter && areaFilter !== "todos"
      ? cfg.servicios.filter((s) => s.area === areaFilter)
      : cfg.servicios;
    servicesGrid.replaceChildren();
    list.forEach((service) => {
      const slugMap = {
        electricidad: "electricidad",
        gasfiteria: "gasfiteria-clima",
        cctv: "ti-cctv",
        construccion: "construccion",
        "gasfiteria-clima": "gasfiteria-clima",
        "ti-cctv": "ti-cctv",
        "aseo-mantencion": "aseo-mantencion"
      };
      const slug = slugMap[service.area] || service.area;
      const card = document.createElement("article");
      card.className = "service-card";
      const title = document.createElement("h3");
      title.textContent = service.titulo;
      const description = document.createElement("p");
      description.textContent = service.descripcion;
      const link = document.createElement("a");
      link.className = "service-card-link";
      link.href = `./servicios/${encodeURIComponent(slug)}.html`;
      link.textContent = "Ver servicio →";
      card.append(title, description, link);
      servicesGrid.append(card);
    });
  };
  if (filterBar && Array.isArray(cfg.areas)) {
    const btns = [{ id: "todos", nombre: "Todos" }, ...cfg.areas];
    filterBar.replaceChildren();
    btns.forEach((area, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-btn ${index === 0 ? "active" : ""}`;
      btn.dataset.filter = area.id;
      btn.textContent = area.nombre;
      btn.setAttribute("aria-pressed", String(index === 0));
      btn.addEventListener("click", () => {
        filterBar.querySelectorAll(".filter-btn").forEach((other) => {
          other.classList.remove("active");
          other.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        renderServices(btn.dataset.filter);
      });
      filterBar.append(btn);
    });
  }
  renderServices("todos");

  const galleryGrid = document.getElementById("gallery-grid");
  if (galleryGrid) {
    let galleryLimit = 12;
    let galleryFilter = "todos";
    const renderGallery = () => {
      galleryGrid.replaceChildren();
      const indexes = galleryFilter === "recientes"
        ? Array.from({ length: 12 }, (_, position) => 53 - position).reverse()
        : Array.from({ length: 53 }, (_, position) => position + 1);
      indexes.slice(0, galleryLimit).forEach((index) => {
      const number = String(index).padStart(2, "0");
      const link = document.createElement("a");
      link.className = "gallery-item";
      link.href = `./img/trabajos/trabajo-${number}.jpg`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", `Abrir fotografía ${number} de trabajos realizados`);

      const image = document.createElement("img");
      image.src = link.href;
      image.alt = `Registro fotográfico de un trabajo de Multiservicios RFA, imagen ${number}`;
      image.loading = "lazy";
      image.decoding = "async";
      link.append(image);
      galleryGrid.append(link);
      });
      const more = document.getElementById("gallery-more");
      if (more) more.hidden = galleryLimit >= indexes.length;
    };
    renderGallery();
    document.querySelectorAll("[data-gallery-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-gallery-filter]").forEach((other) => {
          other.classList.remove("active");
          other.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
        galleryFilter = button.dataset.galleryFilter;
        galleryLimit = 12;
        renderGallery();
      });
    });
    document.getElementById("gallery-more")?.addEventListener("click", () => {
      galleryLimit += 12;
      renderGallery();
    });
  }

  const processGrid = document.getElementById("process-grid");
  if (processGrid && Array.isArray(cfg.proceso)) {
    processGrid.replaceChildren();
    cfg.proceso.forEach((step) => {
      const card = document.createElement("article");
      card.className = "process-card";
      const number = document.createElement("span");
      number.className = "process-step";
      number.textContent = step.paso;
      const title = document.createElement("h3");
      title.textContent = step.titulo;
      const description = document.createElement("p");
      description.textContent = step.descripcion;
      card.append(number, title, description);
      processGrid.append(card);
    });
  }

  const faqList = document.getElementById("faq-list");
  if (faqList && Array.isArray(cfg.preguntas)) {
    faqList.replaceChildren();
    cfg.preguntas.forEach((faq) => {
      const item = document.createElement("details");
      item.className = "faq-item";
      const question = document.createElement("summary");
      question.textContent = faq.q;
      const answer = document.createElement("p");
      answer.textContent = faq.a;
      item.append(question, answer);
      faqList.append(item);
    });
  }

  const bindWhatsAppForm = (formId, feedbackId, { prefix, title, fields }) => {
    const form = document.getElementById(formId);
    const feedback = document.getElementById(feedbackId);
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (document.getElementById("f-website")?.value) return;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const folio = `RFA-${prefix}-${Date.now().toString().slice(-6)}`;
      const formData = new FormData(form);
      const values = fields.map(({ name, label, optional = false }) => {
        const value = String(formData.get(name) || "").trim();
        return value || !optional ? `${label}: ${value}` : null;
      }).filter(Boolean);
      const msg = [`${title} (${folio}) - ${cfg.empresa}`, ...values].join("\n");

      const url = buildWaUrl(cfg.whatsapp, msg);
      if (feedback) {
        feedback.className = "alert alert-success";
        feedback.textContent = "";
        const folioText = document.createElement("strong");
        folioText.textContent = `Folio ${folio} listo. `;
        feedback.append(folioText, "Si no se abrió WhatsApp, ");
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "haz clic aquí";
        feedback.append(link, ".");
        feedback.classList.remove("hidden");
      }
      window.open(url, "_blank", "noopener,noreferrer");
    });
  };

  bindWhatsAppForm("quote-form", "form-feedback", {
    prefix: "PRE",
    title: "Solicitud de presupuesto",
    fields: [
      { name: "nombre", label: "Nombre" },
      { name: "telefono", label: "Teléfono / WhatsApp" },
      { name: "correo", label: "Correo", optional: true },
      { name: "comuna", label: "Comuna / Ciudad" },
      { name: "servicio", label: "Servicio" },
      { name: "tipo_cliente", label: "Tipo de cliente" },
      { name: "urgencia", label: "Urgencia" },
      { name: "descripcion", label: "Detalle del presupuesto" }
    ]
  });

  bindWhatsAppForm("work-order-form", "order-feedback", {
    prefix: "OT",
    title: "Solicitud de orden de trabajo (pendiente de confirmación)",
    fields: [
      { name: "nombre", label: "Nombre" },
      { name: "telefono", label: "Teléfono / WhatsApp" },
      { name: "correo", label: "Correo", optional: true },
      { name: "direccion", label: "Dirección del trabajo" },
      { name: "servicio", label: "Servicio" },
      { name: "tipo_cliente", label: "Tipo de cliente" },
      { name: "fecha", label: "Fecha preferida", optional: true },
      { name: "descripcion", label: "Descripción del trabajo" }
    ]
  });

  const urgentMessage = "Hola, tengo una necesidad técnica urgente. ¿Podemos coordinar atención?";
  ["urgency-wa-btn"].forEach((id) => {
    const link = document.getElementById(id);
    if (link) link.href = buildWaUrl(cfg.whatsapp, urgentMessage);
  });

  const revealElements = document.querySelectorAll(
    ".section-head, .about-grid, .trust-grid, .urgency-card, .coverage-grid, .gallery-toolbar, .journal-grid"
  );
  revealElements.forEach((node) => node.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach((node) => observer.observe(node));
  } else {
    revealElements.forEach((node) => node.classList.add("visible"));
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
