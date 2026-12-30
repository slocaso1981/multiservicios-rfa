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

  const waBase = buildWaUrl(cfg.whatsapp, `Hola ${cfg.empresa}, necesito cotizar un servicio técnico.`);
  ["hero-wa-btn", "contact-wa-btn", "wa-float"].forEach((id) => {
    const a = document.getElementById(id);
    if (a) a.href = waBase;
  });

  const banner = document.getElementById("sample-banner");
  if (banner && !cfg.mostrar_banner_ejemplo) banner.classList.add("hidden");

  const quickAreas = document.getElementById("quick-areas");
  const selectSrv = document.getElementById("f-servicio");
  if (quickAreas && Array.isArray(cfg.areas)) {
    quickAreas.innerHTML = cfg.areas.map((a) =>
      `<button type="button" class="quick-area-btn" data-area="${a.id}"><strong>${a.nombre}</strong><span>${a.detalle || ""}</span></button>`
    ).join("");
    quickAreas.querySelectorAll(".quick-area-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (selectSrv) selectSrv.value = btn.dataset.area;
        document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  if (selectSrv && Array.isArray(cfg.servicios)) {
    selectSrv.innerHTML = cfg.servicios.map((s) => `<option value="${s.titulo}">${s.titulo}</option>`).join("");
  }

  const statsGrid = document.getElementById("stats-grid");
  if (statsGrid && Array.isArray(cfg.estadisticas)) {
    statsGrid.innerHTML = cfg.estadisticas.map((s) =>
      `<div class="stat-item"><strong>${s.valor}</strong><span>${s.etiqueta}</span></div>`
    ).join("");
  }

  const filterBar = document.getElementById("filter-bar");
  const servicesGrid = document.getElementById("services-grid");
  const renderServices = (areaFilter) => {
    if (!servicesGrid || !Array.isArray(cfg.servicios)) return;
    const list = areaFilter && areaFilter !== "todos"
      ? cfg.servicios.filter((s) => s.area === areaFilter)
      : cfg.servicios;
    servicesGrid.innerHTML = list.map((s) => {
      const slugMap = {
        electricidad: "electricidad",
        gasfiteria: "gasfiteria-clima",
        cctv: "ti-cctv",
        construccion: "construccion",
        "gasfiteria-clima": "gasfiteria-clima",
        "ti-cctv": "ti-cctv",
        "aseo-mantencion": "aseo-mantencion"
      };
      const slug = slugMap[s.area] || s.area;
      return `<article class="service-card">
        <h3>${s.titulo}</h3>
        <p>${s.descripcion}</p>
        <a class="service-card-link" href="./servicios/${slug}.html">Ver servicio <span aria-hidden="true">→</span></a>
      </article>`;
    }).join("");
  };
  if (filterBar && Array.isArray(cfg.areas)) {
    const btns = [{ id: "todos", nombre: "Todos" }, ...cfg.areas];
    filterBar.innerHTML = btns.map((b, i) =>
      `<button type="button" class="filter-btn ${i === 0 ? "active" : ""}" data-filter="${b.id}">${b.nombre}</button>`
    ).join("");
    filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBar.querySelectorAll(".filter-btn").forEach((x) => x.classList.remove("active"));
        btn.classList.add("active");
        renderServices(btn.dataset.filter);
      });
    });
  }
  renderServices("todos");

  const processGrid = document.getElementById("process-grid");
  if (processGrid && Array.isArray(cfg.proceso)) {
    processGrid.innerHTML = cfg.proceso.map((p) =>
      `<article class="process-card"><span class="process-step">${p.paso}</span><h3>${p.titulo}</h3><p>${p.descripcion}</p></article>`
    ).join("");
  }

  const faqList = document.getElementById("faq-list");
  if (faqList && Array.isArray(cfg.preguntas)) {
    faqList.innerHTML = cfg.preguntas.map((f) =>
      `<details class="faq-item"><summary>${f.q}</summary><p>${f.a}</p></details>`
    ).join("");
  }

  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  const form = document.getElementById("quote-form");
  const feedback = document.getElementById("form-feedback");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const hp = document.getElementById("f-website")?.value;
      if (hp) return;

      const nombre = document.getElementById("f-nombre")?.value.trim() || "";
      const telefono = document.getElementById("f-telefono")?.value.trim() || "";
      const correo = document.getElementById("f-correo")?.value.trim() || "";
      const comuna = document.getElementById("f-comuna")?.value.trim() || "";
      const servicio = document.getElementById("f-servicio")?.value || "";
      const tipo = document.getElementById("f-tipo")?.value || "";
      const urgencia = document.getElementById("f-urgencia")?.value || "";
      const descripcion = document.getElementById("f-descripcion")?.value.trim() || "";

      if (nombre.length < 2 || telefono.length < 6 || comuna.length < 2 || descripcion.length < 8) {
        if (feedback) {
          feedback.className = "alert alert-error";
          feedback.textContent = "Completa nombre, teléfono, comuna y descripción antes de enviar.";
          feedback.classList.remove("hidden");
        }
        return;
      }

      const folio = `RFA-${Date.now().toString().slice(-6)}`;
      const msg = [
        `Solicitud de cotización (${folio}) - ${cfg.empresa}`,
        `Nombre: ${nombre}`,
        `Teléfono: ${telefono}`,
        correo ? `Correo: ${correo}` : null,
        `Comuna: ${comuna}`,
        `Servicio: ${servicio}`,
        `Tipo: ${tipo} | Urgencia: ${urgencia}`,
        `Detalle: ${descripcion}`
      ].filter(Boolean).join("\n");

      const url = buildWaUrl(cfg.whatsapp, msg);
      if (feedback) {
        feedback.className = "alert alert-success";
        feedback.innerHTML = `Folio <strong>${folio}</strong> listo. Si no se abrió WhatsApp, <a href="${url}" target="_blank" rel="noopener noreferrer">haz clic aquí</a>.`;
        feedback.classList.remove("hidden");
      }
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
})();
