(async function () {
  const config = window.RFA_SUPABASE || {};
  const form = document.getElementById("work-order-form");
  const feedback = document.getElementById("order-feedback");

  const showFeedback = (message, isError = false, linkUrl = "") => {
    feedback.replaceChildren();
    feedback.className = `alert ${isError ? "alert-error" : "alert-success"}`;
    feedback.append(document.createTextNode(message));
    if (linkUrl) {
      feedback.append(document.createTextNode(" "));
      const link = document.createElement("a");
      link.href = linkUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Abrir WhatsApp";
      feedback.append(link);
    }
    feedback.classList.remove("hidden");
  };

  let company = { nombre: "Multiservicios RFA", whatsapp: "56978599788" };
  let services = [];
  try {
    const response = await fetch("./data/config.json", { cache: "no-store" });
    if (!response.ok) throw new Error("No se pudo cargar la lista de servicios.");
    const data = await response.json();
    company = { ...company, ...(typeof data.empresa === "object" ? data.empresa : {}) };
    services = Array.isArray(data.servicios) ? data.servicios : [];
  } catch (error) {
    showFeedback("No se pudo cargar la lista de servicios. Recarga la página para volver a intentar.", true);
    return;
  }

  const select = document.getElementById("ot-servicio");
  services.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.titulo;
    option.textContent = service.titulo;
    select.append(option);
  });
  const requestedService = new URLSearchParams(window.location.search).get("servicio");
  const preselected = services.find((service) => service.id === requestedService);
  if (preselected) select.value = preselected.titulo;

  const preferredDate = document.getElementById("ot-fecha");
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
  preferredDate.min = localToday;

  const phone = String(company.whatsapp || "56978599788").replace(/\D+/g, "");
  const contactUrl = `https://wa.me/${phone}?text=${encodeURIComponent(`Hola ${company.nombre}, necesito coordinar una orden de trabajo.`)}`;
  document.getElementById("order-contact-phone").textContent = `+${phone}`;
  document.getElementById("order-wa-btn").href = contactUrl;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const codigo = `RFA-OT-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const order = {
      codigo,
      nombre: String(data.get("nombre")).trim(),
      telefono: String(data.get("telefono")).trim(),
      correo: String(data.get("correo")).trim() || null,
      direccion: String(data.get("direccion")).trim(),
      servicio: String(data.get("servicio")),
      tipo_cliente: String(data.get("tipo_cliente")),
      fecha_preferida: String(data.get("fecha_preferida")) || null,
      descripcion: String(data.get("descripcion")).trim()
    };
    const message = [
      `Solicitud de orden de trabajo ${codigo} - ${company.nombre}`,
      `Nombre: ${order.nombre}`,
      `Teléfono: ${order.telefono}`,
      order.correo ? `Correo: ${order.correo}` : null,
      `Dirección: ${order.direccion}`,
      `Servicio: ${order.servicio}`,
      `Tipo de cliente: ${order.tipo_cliente}`,
      order.fecha_preferida ? `Fecha preferida: ${order.fecha_preferida}` : null,
      `Descripción: ${order.descripcion}`
    ].filter(Boolean).join("\n");
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    const whatsappWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    if (!config.url || !config.anonKey) {
      showFeedback(
        `Folio ${codigo}: WhatsApp está listo, pero la orden todavía no se guarda en el panel porque falta configurar Supabase.`,
        true,
        whatsappUrl
      );
      return;
    }

    try {
      const response = await fetch(`${config.url.replace(/\/+$/, "")}/rest/v1/rfa_work_orders`, {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify(order)
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || `HTTP ${response.status}`);
      }
      showFeedback(`Orden ${codigo} registrada. Confirma los datos enviando el mensaje de WhatsApp.`, false, whatsappWindow ? "" : whatsappUrl);
      form.reset();
    } catch (error) {
      showFeedback(
        `No se pudo guardar la orden ${codigo} en el panel (${error.message}). El resumen de WhatsApp sigue disponible.`,
        true,
        whatsappWindow ? "" : whatsappUrl
      );
    }
  });
})();
