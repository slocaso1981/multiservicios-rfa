(() => {
  "use strict";

  const ICON_PATHS = {
    bolt: ["M13 2L3 14h7l-1 8 10-12h-7l1-8z"],
    thermo: [
      "M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z",
    ],
    hammer: [
      "M15 12l-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9",
      "M17.64 15L22 10.64",
      "M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91",
    ],
    shield: [
      "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
      "M9 12l2 2 4-4",
    ],
    sparkles: [
      "M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z",
      "M19 3v4M21 5h-4",
    ],
  };

  let state = {
    services: [],
    activeFilter: "todos",
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeIcon(iconKey) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const paths = ICON_PATHS[iconKey] || ICON_PATHS.bolt;
    for (const d of paths) {
      const p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    }
    return svg;
  }

  function buildWhatsAppUrl(rawPhone, text) {
    const digits = String(rawPhone || "").replace(/\D+/g, "");
    if (!digits) return "#contacto";
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  function selectServiceAndScroll(serviceTitle) {
    const select = document.getElementById("f-servicio");
    if (select) {
      select.value = serviceTitle;
    }
    const target = document.getElementById("contacto");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
    const nameInput = document.getElementById("f-nombre");
    if (nameInput) {
      window.setTimeout(() => nameInput.focus(), 450);
    }
  }

  function renderStats(stats) {
    const grid = document.getElementById("stats-grid");
    grid.replaceChildren();
    for (const item of stats || []) {
      const card = el("div", "stat-item");
      card.appendChild(el("div", "stat-value", item.valor));
      card.appendChild(el("div", "stat-label", item.etiqueta));
      grid.appendChild(card);
    }
  }

  function renderQuickAreas(services) {
    const wrap = document.getElementById("quick-areas");
    wrap.replaceChildren();
    for (const svc of services || []) {
      const btn = el("button", "quick-area-btn");
      btn.type = "button";
      btn.appendChild(el("span", "", svc.titulo));
      btn.appendChild(el("span", "arrow", "→"));
      btn.addEventListener("click", () => selectServiceAndScroll(svc.titulo));
      wrap.appendChild(btn);
    }
  }

  function renderFilterBar(services) {
    const bar = document.getElementById("filter-bar");
    bar.replaceChildren();
    const options = [{ id: "todos", label: "Todos los servicios" }];
    for (const svc of services) {
      options.push({ id: svc.id, label: svc.etiquetas?.[0] || svc.titulo });
    }

    for (const opt of options) {
      const btn = el(
        "button",
        `filter-btn${state.activeFilter === opt.id ? " active" : ""}`,
        opt.label
      );
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.activeFilter === opt.id));
      btn.addEventListener("click", () => {
        state.activeFilter = opt.id;
        renderFilterBar(state.services);
        renderServices(state.services);
      });
      bar.appendChild(btn);
    }
  }

  function renderServices(services) {
    const grid = document.getElementById("services-grid");
    grid.replaceChildren();
    const filtered =
      state.activeFilter === "todos"
        ? services
        : services.filter((s) => s.id === state.activeFilter);

    for (const svc of filtered) {
      const card = el("article", "service-card");

      const iconBox = el("div", "service-icon");
      iconBox.appendChild(makeIcon(svc.icono));
      card.appendChild(iconBox);

      card.appendChild(el("h3", "", svc.titulo));
      card.appendChild(el("p", "", svc.resumen));

      if (Array.isArray(svc.incluye) && svc.incluye.length > 0) {
        const ul = el("ul", "service-list");
        for (const inc of svc.incluye) {
          ul.appendChild(el("li", "", inc));
        }
        card.appendChild(ul);
      }

      if (Array.isArray(svc.etiquetas) && svc.etiquetas.length > 0) {
        const tags = el("div", "service-tags");
        for (const t of svc.etiquetas) {
          tags.appendChild(el("span", "tag", t));
        }
        card.appendChild(tags);
      }

      const btn = el("button", "btn btn-outline btn-sm", "Cotizar este servicio");
      btn.type = "button";
      btn.addEventListener("click", () => selectServiceAndScroll(svc.titulo));
      card.appendChild(btn);

      grid.appendChild(card);
    }
  }

  function populateServiceSelect(services) {
    const select = document.getElementById("f-servicio");
    select.replaceChildren();
    for (const svc of services) {
      const opt = el("option", "", svc.titulo);
      opt.value = svc.titulo;
      select.appendChild(opt);
    }
    const extra = el("option", "", "Otro servicio / Mantención integral");
    extra.value = "Otro servicio / Mantención integral";
    select.appendChild(extra);
  }

  function renderProcess(steps) {
    const grid = document.getElementById("process-grid");
    grid.replaceChildren();
    for (const step of steps || []) {
      const card = el("article", "process-card");
      card.appendChild(el("span", "process-num", step.paso));
      card.appendChild(el("h3", "", step.titulo));
      card.appendChild(el("p", "", step.descripcion));
      grid.appendChild(card);
    }
  }

  function renderFaqs(faqs) {
    const list = document.getElementById("faq-list");
    list.replaceChildren();
    for (const faq of faqs || []) {
      const details = el("details", "faq-item");
      details.appendChild(el("summary", "", faq.pregunta));
      details.appendChild(el("p", "", faq.respuesta));
      list.appendChild(details);
    }
  }

  function applyEmpresa(empresa) {
    const nombre = empresa.nombre || "Multiservicios RFA";
    document.title = `${nombre} | Soluciones Integrales`;
    document.getElementById("nav-brand-name").textContent = nombre;
    document.getElementById("hero-badge").textContent =
      empresa.badge_hero || "Atención residencial, comercial e industrial";
    document.getElementById("hero-lead").textContent =
      empresa.descripcion || "";
    document.getElementById("contact-phone").textContent =
      empresa.telefono_visible || empresa.whatsapp || "";
    document.getElementById("contact-email").textContent = empresa.correo || "";
    document.getElementById("contact-coverage").textContent =
      empresa.cobertura || "";
    document.getElementById("contact-hours").textContent =
      empresa.horario || "";
    document.getElementById(
      "footer-copy"
    ).textContent = `© ${new Date().getFullYear()} ${nombre}. Todos los derechos reservados.`;

    const waUrl = buildWhatsAppUrl(
      empresa.whatsapp,
      `Hola ${nombre}, quiero solicitar una cotización.`
    );
    for (const id of ["hero-wa-btn", "contact-wa-btn", "wa-float"]) {
      const a = document.getElementById(id);
      if (a) a.href = waUrl;
    }

    const banner = document.getElementById("sample-banner");
    if (empresa.aviso_datos_ejemplo) {
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  }

  function showFeedback(type, message, whatsappUrl) {
    const box = document.getElementById("form-feedback");
    box.className = `alert ${type === "success" ? "alert-success" : "alert-error"}`;
    box.replaceChildren();
    box.appendChild(el("div", "", message));
    if (whatsappUrl) {
      const actions = el("div", "alert-actions");
      const link = el("a", "btn btn-primary btn-sm", "Enviar también por WhatsApp");
      link.href = whatsappUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      actions.appendChild(link);
      box.appendChild(actions);
    }
  }

  function setupMobileMenu() {
    const toggle = document.getElementById("nav-toggle");
    const links = document.getElementById("nav-links");
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    for (const a of links.querySelectorAll("a")) {
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    }
  }

  function setupForm() {
    const form = document.getElementById("quote-form");
    const submitBtn = document.getElementById("quote-submit");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const payload = {
        nombre: form.nombre.value.trim(),
        telefono: form.telefono.value.trim(),
        correo: form.correo.value.trim(),
        comuna: form.comuna.value.trim(),
        servicio: form.servicio.value,
        tipo_cliente: form.tipo_cliente.value,
        urgencia: form.urgencia.value,
        descripcion: form.descripcion.value.trim(),
        website: form.website.value,
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando solicitud...";

      try {
        const resp = await fetch("/api/cotizaciones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          const detail = Array.isArray(data.detail)
            ? data.detail.map((d) => d.msg).join(" ")
            : data.detail || "Revisa los campos e inténtalo nuevamente.";
          showFeedback("error", `No se pudo enviar: ${detail}`);
          return;
        }
        showFeedback(
          "success",
          `¡Gracias! Registramos tu solicitud con el código ${data.codigo}. ${data.mensaje}`,
          data.whatsapp_url
        );
        form.reset();
      } catch {
        showFeedback(
          "error",
          "Error de conexión con el servidor. Inténtalo nuevamente en unos segundos."
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Enviar solicitud de cotización";
      }
    });
  }

  async function init() {
    setupMobileMenu();
    setupForm();
    try {
      const resp = await fetch("/api/config", { cache: "no-store" });
      if (!resp.ok) throw new Error("No se pudo cargar config");
      const cfg = await resp.json();
      state.services = cfg.servicios || [];
      applyEmpresa(cfg.empresa || {});
      renderStats(cfg.estadisticas || []);
      renderQuickAreas(state.services);
      renderFilterBar(state.services);
      renderServices(state.services);
      populateServiceSelect(state.services);
      renderProcess(cfg.proceso || []);
      renderFaqs(cfg.preguntas_frecuentes || []);
    } catch {
      showFeedback(
        "error",
        "No se pudo cargar la configuración del sitio desde el servidor."
      );
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
