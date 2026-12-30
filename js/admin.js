(() => {
  "use strict";

  const config = window.RFA_SUPABASE || {};
  const baseUrl = String(config.url || "").replace(/\/+$/, "");
  const sessionKey = "rfa_staff_session";
  const statuses = ["pendiente", "asignada", "en_progreso", "completada", "cancelada"];
  let session = null;
  let staff = [];
  let workOrders = [];

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  async function responseError(response) {
    const body = await response.text();
    try {
      const parsed = JSON.parse(body);
      return parsed.msg || parsed.message || parsed.error_description || body;
    } catch {
      return body || `HTTP ${response.status}`;
    }
  }

  async function supabase(path, { method = "GET", token = "", body, prefer } = {}) {
    if (!baseUrl || !config.anonKey) {
      throw new Error("Falta configurar la URL y la clave pública de Supabase en js/supabase-config.js.");
    }
    const headers = { apikey: config.anonKey };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (prefer) headers.Prefer = prefer;
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store"
    });
    if (!response.ok) throw new Error(await responseError(response));
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  function showLogin(message = "") {
    document.getElementById("login-view").classList.remove("hidden");
    document.getElementById("dashboard-view").classList.add("hidden");
    document.getElementById("logout-btn").classList.add("hidden");
    const error = document.getElementById("login-error");
    error.textContent = message;
    error.classList.toggle("hidden", !message);
  }

  function showDashboard() {
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("dashboard-view").classList.remove("hidden");
    document.getElementById("logout-btn").classList.remove("hidden");
    document.getElementById("staff-summary").textContent =
      `${session.nombre} · ${session.role === "ceo" ? "CEO" : "Técnico"}`;
  }

  function showDashboardError(message) {
    const error = document.getElementById("dashboard-error");
    error.textContent = message;
    error.classList.remove("hidden");
  }

  function renderKpis(items) {
    const counts = Object.fromEntries(statuses.map((status) => [
      status,
      items.filter((item) => item.estado === status).length
    ]));
    const wrap = document.getElementById("admin-kpis");
    wrap.replaceChildren();
    [
      ["Órdenes visibles", items.length],
      ["Pendientes", counts.pendiente],
      ["Asignadas", counts.asignada],
      ["En progreso", counts.en_progreso],
      ["Completadas", counts.completada]
    ].forEach(([label, value]) => {
      const card = element("div", "kpi-card");
      card.append(element("div", "kpi-value", value), element("div", "kpi-label", label));
      wrap.append(card);
    });
  }

  function formatDate(value) {
    if (!value) return "Sin fecha preferida";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString("es-CL", { dateStyle: "medium" });
  }

  function statusLabel(status) {
    return status.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function addMeta(meta, label, value) {
    const row = element("div");
    row.append(element("strong", "", `${label}: `), document.createTextNode(value || "—"));
    meta.append(row);
  }

  function renderOrders() {
    const filter = document.getElementById("status-filter").value;
    const query = document.getElementById("search-input").value.trim().toLocaleLowerCase("es-CL");
    const visible = workOrders.filter((order) => {
      if (filter && order.estado !== filter) return false;
      if (!query) return true;
      return [
        order.codigo, order.nombre, order.direccion, order.servicio, order.telefono
      ].some((value) => String(value || "").toLocaleLowerCase("es-CL").includes(query));
    });
    renderKpis(visible);
    const list = document.getElementById("admin-list");
    list.replaceChildren();
    if (!visible.length) {
      list.append(element("div", "empty-state", "No hay órdenes que coincidan con el filtro actual."));
      return;
    }

    visible.forEach((order) => {
      const card = element("article", "quote-admin-card");
      const top = element("div", "quote-admin-top");
      top.append(
        element("span", "quote-code", `${order.codigo} · ${order.nombre}`),
        element("span", `status-pill status-${order.estado}`, statusLabel(order.estado))
      );
      card.append(top);

      const meta = element("div", "quote-meta");
      addMeta(meta, "Servicio", order.servicio);
      addMeta(meta, "Teléfono", order.telefono);
      addMeta(meta, "Correo", order.correo || "—");
      addMeta(meta, "Dirección", order.direccion);
      addMeta(meta, "Cliente", order.tipo_cliente);
      addMeta(meta, "Fecha preferida", formatDate(order.fecha_preferida));
      addMeta(meta, "Creada", new Date(order.created_at).toLocaleString("es-CL"));
      card.append(meta, element("div", "quote-desc", order.descripcion));

      const controls = element("div", "quote-controls");
      const status = document.createElement("select");
      status.setAttribute("aria-label", `Estado de ${order.codigo}`);
      statuses.forEach((value) => {
        const option = element("option", "", statusLabel(value));
        option.value = value;
        option.selected = value === order.estado;
        status.append(option);
      });
      controls.append(status);

      const notes = document.createElement("input");
      notes.type = "text";
      notes.maxLength = 1000;
      notes.placeholder = "Notas internas";
      notes.value = order.notas_internas || "";
      notes.setAttribute("aria-label", `Notas internas de ${order.codigo}`);
      controls.append(notes);

      if (session.role === "ceo") {
        const assignee = document.createElement("select");
        assignee.setAttribute("aria-label", `Técnico asignado a ${order.codigo}`);
        const unassigned = element("option", "", "Sin asignar");
        unassigned.value = "";
        assignee.append(unassigned);
        staff.filter((person) => person.role === "tecnico" && person.active).forEach((person) => {
          const option = element("option", "", person.nombre);
          option.value = person.user_id;
          option.selected = person.user_id === order.asignado_a;
          assignee.append(option);
        });
        controls.append(assignee);

        const save = element("button", "btn btn-dark btn-sm", "Guardar");
        save.type = "button";
        save.addEventListener("click", () => updateOrder(order.id, {
          estado: status.value,
          notas_internas: notes.value.trim() || null,
          asignado_a: assignee.value || null
        }, save));
        controls.append(save);
      } else {
        const save = element("button", "btn btn-dark btn-sm", "Guardar");
        save.type = "button";
        save.addEventListener("click", () => updateOrder(order.id, {
          estado: status.value,
          notas_internas: notes.value.trim() || null
        }, save));
        controls.append(save);
      }

      const whatsapp = element("a", "btn btn-outline btn-sm", "Contactar");
      whatsapp.href = `https://wa.me/${String(order.telefono).replace(/\D+/g, "")}`;
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener noreferrer";
      controls.append(whatsapp);
      card.append(controls);
      list.append(card);
    });
  }

  async function loadOrders() {
    document.getElementById("dashboard-error").classList.add("hidden");
    const params = new URLSearchParams({
      select: "id,codigo,nombre,telefono,correo,direccion,servicio,tipo_cliente,fecha_preferida,descripcion,estado,notas_internas,asignado_a,created_at",
      order: "created_at.desc",
      limit: "500"
    });
    const [orders, people] = await Promise.all([
      supabase(`/rest/v1/rfa_work_orders?${params}`, { token: session.access_token }),
      session.role === "ceo"
        ? supabase("/rest/v1/rfa_staff?select=user_id,nombre,role,active&order=nombre.asc", { token: session.access_token })
        : Promise.resolve([])
    ]);
    workOrders = orders;
    staff = people;
    renderOrders();
  }

  async function updateOrder(id, patch, button) {
    button.disabled = true;
    button.textContent = "Guardando...";
    try {
      await supabase(`/rest/v1/rfa_work_orders?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        token: session.access_token,
        body: patch,
        prefer: "return=minimal"
      });
      await loadOrders();
    } catch (error) {
      showDashboardError(`No se pudo guardar la orden: ${error.message}`);
    } finally {
      button.disabled = false;
      button.textContent = "Guardar";
    }
  }

  async function loadProfile(accessToken, user) {
    const query = new URLSearchParams({
      select: "user_id,nombre,role,active",
      user_id: `eq.${user.id}`,
      limit: "1"
    });
    const rows = await supabase(`/rest/v1/rfa_staff?${query}`, { token: accessToken });
    const profile = rows[0];
    if (!profile || !profile.active || !["ceo", "tecnico"].includes(profile.role)) {
      throw new Error("Esta cuenta no está autorizada como CEO o técnico.");
    }
    return {
      access_token: accessToken,
      user_id: profile.user_id,
      nombre: profile.nombre,
      role: profile.role
    };
  }

  async function login(email, password) {
    const result = await supabase("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email, password }
    });
    try {
      session = await loadProfile(result.access_token, result.user);
    } catch (error) {
      await supabase("/auth/v1/logout", { method: "POST", token: result.access_token }).catch(() => {});
      throw error;
    }
    sessionStorage.setItem(sessionKey, JSON.stringify(session));
    showDashboard();
    try {
      await loadOrders();
    } catch (error) {
      showDashboardError(`No se pudieron cargar las órdenes: ${error.message}`);
    }
  }

  async function restoreSession() {
    const saved = sessionStorage.getItem(sessionKey);
    if (!saved) return;
    try {
      const previous = JSON.parse(saved);
      const user = await supabase("/auth/v1/user", { token: previous.access_token });
      session = await loadProfile(previous.access_token, user);
      sessionStorage.setItem(sessionKey, JSON.stringify(session));
      showDashboard();
      try {
        await loadOrders();
      } catch (error) {
        showDashboardError(`No se pudieron cargar las órdenes: ${error.message}`);
      }
    } catch {
      sessionStorage.removeItem(sessionKey);
      showLogin();
    }
  }

  async function init() {
    const loginForm = document.getElementById("login-form");
    const recoveryForm = document.getElementById("recovery-form");
    const recoveryEmail = document.getElementById("recovery-email");
    const recoveryFeedback = document.getElementById("recovery-feedback");

    document.getElementById("show-recovery").addEventListener("click", (event) => {
      event.preventDefault();
      recoveryEmail.value = document.getElementById("staff-email").value.trim();
      loginForm.classList.add("hidden");
      document.getElementById("show-recovery").classList.add("hidden");
      recoveryForm.classList.remove("hidden");
      recoveryEmail.focus();
    });

    document.getElementById("show-login").addEventListener("click", (event) => {
      event.preventDefault();
      recoveryForm.classList.add("hidden");
      loginForm.classList.remove("hidden");
      document.getElementById("show-recovery").classList.remove("hidden");
      document.getElementById("staff-email").focus();
    });

    recoveryForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!recoveryForm.reportValidity()) return;
      const button = document.getElementById("recovery-submit");
      button.disabled = true;
      button.textContent = "Enviando...";
      recoveryFeedback.classList.add("hidden");
      try {
        if (!baseUrl || !config.anonKey) {
          throw new Error("El panel aún no está conectado a Supabase.");
        }
        const redirectTo =
          "https://slocaso1981.github.io/multiservicios-rfa/restablecer-contrasena.html";
        const response = await fetch(
          `${baseUrl}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`,
          {
            method: "POST",
            headers: {
              apikey: config.anonKey,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: recoveryEmail.value.trim() }),
            cache: "no-store"
          }
        );
        if (!response.ok) throw new Error(await responseError(response));
        recoveryFeedback.textContent =
          "Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña. Revisa también spam.";
        recoveryFeedback.className = "alert alert-success";
      } catch (error) {
        recoveryFeedback.textContent = `No se pudo solicitar la recuperación: ${error.message}`;
        recoveryFeedback.className = "alert alert-error";
      } finally {
        button.disabled = false;
        button.textContent = "Enviar enlace de recuperación";
      }
    });

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const button = document.getElementById("login-submit");
      button.disabled = true;
      button.textContent = "Ingresando...";
      try {
        await login(
          document.getElementById("staff-email").value.trim(),
          document.getElementById("staff-password").value
        );
      } catch (error) {
        showLogin(`No se pudo iniciar sesión: ${error.message}`);
      } finally {
        button.disabled = false;
        button.textContent = "Ingresar";
      }
    });

    document.getElementById("logout-btn").addEventListener("click", async () => {
      const token = session?.access_token;
      sessionStorage.removeItem(sessionKey);
      session = null;
      showLogin();
      if (token && baseUrl && config.anonKey) {
        try {
          await supabase("/auth/v1/logout", { method: "POST", token });
        } catch (error) {
          showLogin(`Se cerró la sesión localmente; Supabase informó: ${error.message}`);
        }
      }
    });

    document.getElementById("refresh-btn").addEventListener("click", async () => {
      try {
        await loadOrders();
      } catch (error) {
        showDashboardError(`No se pudieron cargar las órdenes: ${error.message}`);
      }
    });
    document.getElementById("status-filter").addEventListener("change", renderOrders);
    document.getElementById("search-input").addEventListener("input", renderOrders);

    if (!baseUrl || !config.anonKey) {
      showLogin("El panel aún no está conectado: falta configurar el proyecto Supabase.");
      return;
    }
    await restoreSession();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
