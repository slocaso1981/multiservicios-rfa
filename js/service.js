(async function () {
  const page = document.body.dataset.service;
  if (!page) return;

  const fallbackCompany = {
    nombre: "Multiservicios RFA",
    whatsapp: "56978599788",
    telefono_visible: "+56 9 48616782",
    correo: "mserv.eirl@gmail.com",
    cobertura: "Región Metropolitana y alrededores",
    horario: "Lunes a sábado · 08:00 a 19:00 hrs"
  };

  let company = fallbackCompany;
  let services = [];

  try {
    const res = await fetch("../data/config.json", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      company = json.empresa && typeof json.empresa === "object"
        ? { ...fallbackCompany, ...json.empresa }
        : fallbackCompany;
      services = Array.isArray(json.servicios) ? json.servicios : [];
    }
  } catch (_) {}

  const service = services.find((item) => item.id === page);
  if (!service) return;

  const title = service.titulo;
  document.title = `${title} | Multiservicios RFA`;

  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.setAttribute("content", service.resumen);

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText("service-title", title);
  setText("service-summary", service.resumen);
  setText("nav-brand-name", company.nombre);
  setText("service-cta-copy", `Cotiza ${title.toLowerCase()} para tu hogar, empresa o comunidad.`);

  const includes = document.getElementById("service-includes");
  if (includes) {
    includes.innerHTML = (service.incluye || []).map((item) => `<li>${item}</li>`).join("");
  }

  const phone = String(company.whatsapp || fallbackCompany.whatsapp).replace(/\D+/g, "");
  const message = `Hola ${company.nombre}, necesito cotizar el servicio: ${title}.`;
  const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  ["service-wa-main", "service-wa-card", "wa-float"].forEach((id) => {
    const link = document.getElementById(id);
    if (link) link.href = waUrl;
  });
})();
