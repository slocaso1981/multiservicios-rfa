(() => {
  "use strict";

  const config = window.RFA_SUPABASE || {};
  const baseUrl = String(config.url || "").replace(/\/+$/, "");
  const form = document.getElementById("password-form");
  const feedback = document.getElementById("password-feedback");
  const loginLink = document.getElementById("login-link-wrap");
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = fragment.get("access_token");
  const isRecovery = fragment.get("type") === "recovery";

  function showMessage(message, isError = false) {
    feedback.textContent = message;
    feedback.className = `alert ${isError ? "alert-error" : "alert-success"}`;
  }

  if (accessToken) {
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }

  if (!accessToken || !isRecovery) {
    showMessage("El enlace de recuperación no es válido o ya venció. Solicita uno nuevo desde el acceso del panel.", true);
    loginLink.classList.remove("hidden");
    return;
  }

  form.classList.remove("hidden");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const password = document.getElementById("new-password").value;
    const confirmation = document.getElementById("confirm-password").value;
    if (password !== confirmation) {
      showMessage("Las contraseñas no coinciden.", true);
      return;
    }

    const button = document.getElementById("password-submit");
    button.disabled = true;
    button.textContent = "Guardando...";
    feedback.classList.add("hidden");
    try {
      if (!baseUrl || !config.anonKey) {
        throw new Error("No está disponible la configuración de Supabase.");
      }
      const response = await fetch(`${baseUrl}/auth/v1/user`, {
        method: "PUT",
        headers: {
          apikey: config.anonKey,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password }),
        cache: "no-store"
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.msg || body.message || body.error_description || "No se pudo actualizar la contraseña.");
      }
      form.classList.add("hidden");
      showMessage("Tu contraseña se actualizó. Ya puedes iniciar sesión con la nueva clave.");
      loginLink.classList.remove("hidden");
    } catch (error) {
      showMessage(`No se pudo actualizar la contraseña: ${error.message}`, true);
    } finally {
      button.disabled = false;
      button.textContent = "Guardar nueva contraseña";
    }
  });
})();
