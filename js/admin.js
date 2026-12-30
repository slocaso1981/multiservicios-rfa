(() => {
  "use strict";

  const ESTADOS = ["pendiente", "contactado", "cotizado", "cerrado"];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
  }

  function showLogin(errorMsg) {
    document.getElementById("login-view").classList.remove("hidden");
    document.getElementById("dashboard-view").classList.add("hidden");
    document.getElementById("logout-btn").classList.add("hidden");
    const err = document.getElementById("login-error");
    if (errorMsg) {
      err.textContent = errorMsg;
      err.classList.remove("hidden");
    } else {
      err.classList.add("hidden");
    }
  }

  function showDashboard() {
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("dashboard-view").classList.remove("hidden");
    document.getElementById("logout-btn").classList.remove("hidden");
  }

  function renderKpis(resumen) {
    const wrap = document.getElementById("admin-kpis");
    wrap.replaceChildren();
    const defs = [
      ["Total", resumen.total || 0],
      ["Pendientes", resumen.pendiente || 0],
      ["Contactados", resumen.contactado || 0],
      ["Cotizados", resumen.cotizado || 0],
      ["Cerrados", resumen.cerrado || 0],
    ];
    for (const [label, value] of defs) {
      const card = el("div", "kpi-card");
      card.appendChild(el("div", "kpi-value", value));
      card.appendChild(el("div", "kpi-label", label));
      wrap.appendChild(card);
    }
  }

  function renderItems(items) {
    const list = document.getElementById("admin-list");
    list.replaceChildren();
    if (!items.length) {
      list.appendChild(
        el("div", "empty-state", "No hay solicitudes que coincidan con el filtro actual.")
      );
      return;
    }

    for (const item of items) {
      const card = el("article", "quote-admin-card");

      const top = el("div", "quote-admin-top");
      const left = el("div");
      left.appendChild(el("span", "quote-code", `${item.codigo} · ${item.nombre}`));
      top.appendChild(left);

      const badges = el("div");
      badges.appendChild(el("span", `status-pill urgencia-${item.urgencia}`, item.urgencia));
      badges.appendChild(document.createTextNode(" "));
      badges.appendChild(el("span", `status-pill status-${item.estado}`, item.estado));
      top.appendChild(badges);
      card.appendChild(top);

      const meta = el("div", "quote-meta");
      const fields = [
        ["Servicio", item.servicio],
        ["Teléfono", item.telefono],
        ["Correo", item.correo || "—"],
        ["Comuna", item.comuna],
        ["Cliente", item.tipo_cliente],
        ["Fecha", formatDate(item.creado_en)],
      ];
      for (const [label, val] of fields) {
        const div = el("div");
        const strong = el("strong", "", `${label}: `);
        div.appendChild(strong);
        div.appendChild(document.createTextNode(val));
        meta.appendChild(div);
      }
      card.appendChild(meta);

      card.appendChild(el("div", "quote-desc", item.descripcion));

      const controls = el("div", "quote-controls");
      const sel = el("select");
      for (const st of ESTADOS) {
        const opt = el("option", "", st.charAt(0).toUpperCase() + st.slice(1));
        opt.value = st;
        if (st === item.estado) opt.selected = true;
        sel.appendChild(opt);
      }
      controls.appendChild(sel);

      const notes = el("input");
      notes.type = "text";
      notes.placeholder = "Notas internas (ej. visita martes 10:00)...";
      notes.value = item.notas_internas || "";
      controls.appendChild(notes);

      const saveBtn = el("button", "btn btn-dark btn-sm", "Guardar");
      saveBtn.type = "button";
      saveBtn.addEventListener("click", async () => {
        saveBtn.disabled = true;
        saveBtn.textContent = "Guardando...";
        try {
          const resp = await fetch(`/api/admin/cotizaciones/${item.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ estado: sel.value, notas_internas: notes.value }),
          });
          if (resp.status === 401) {
            showLogin("Tu sesión expiró.");
            return;
          }
          if (!resp.ok) throw new Error();
          await loadCotizaciones();
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = "Guardar";
        }
      });
      controls.appendChild(saveBtn);

      const delBtn = el("button", "btn btn-danger btn-sm", "Eliminar");
      delBtn.type = "button";
      delBtn.addEventListener("click", async () => {
        if (!window.confirm(`¿Eliminar la solicitud ${item.codigo}?`)) return;
        const resp = await fetch(`/api/admin/cotizaciones/${item.id}`, {
          method: "DELETE",
        });
        if (resp.status === 401) {
          showLogin("Tu sesión expiró.");
          return;
        }
        if (resp.ok) {
          await loadCotizaciones();
        }
      });
      controls.appendChild(delBtn);

      card.appendChild(controls);
      list.appendChild(card);
    }
  }

  async function loadCotizaciones() {
    const estado = document.getElementById("status-filter").value;
    const q = document.getElementById("search-input").value.trim();
    const params = new URLSearchParams();
    if (estado) params.set("estado", estado);
    if (q) params.set("q", q);
    const resp = await fetch(`/api/admin/cotizaciones?${params.toString()}`, {
      cache: "no-store",
    });
    if (resp.status === 401) {
      showLogin();
      return;
    }
    const data = await resp.json();
    renderKpis(data.resumen || {});
    renderItems(data.items || []);
  }

  async function init() {
    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = document.getElementById("admin-token").value.trim();
      const resp = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!resp.ok) {
        const d = await resp.json().catch(() => ({}));
        showLogin(d.detail || "Clave incorrecta.");
        return;
      }
      document.getElementById("admin-token").value = "";
      showDashboard();
      await loadCotizaciones();
    });

    document.getElementById("logout-btn").addEventListener("click", async () => {
      await fetch("/api/admin/logout", { method: "POST" });
      showLogin();
    });

    document.getElementById("refresh-btn").addEventListener("click", loadCotizaciones);
    document.getElementById("status-filter").addEventListener("change", loadCotizaciones);

    let debounce;
    document.getElementById("search-input").addEventListener("input", () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(loadCotizaciones, 250);
    });

    const me = await fetch("/api/admin/me", { cache: "no-store" });
    const status = await me.json().catch(() => ({ authenticated: false }));
    if (status.authenticated) {
      showDashboard();
      await loadCotizaciones();
    } else {
      showLogin();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
