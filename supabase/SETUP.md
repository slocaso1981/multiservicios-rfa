# Configurar el panel privado de órdenes

GitHub Pages solo sirve archivos estáticos. Supabase proporciona el inicio de sesión y protege los registros con Row Level Security (RLS).

1. Crea un proyecto Supabase y abre **SQL Editor**.
2. Ejecuta el contenido de `schema.sql`.
3. En **Authentication → Users**, crea cuentas para el CEO y cada técnico.
4. Copia el UUID de cada usuario y ejecuta en SQL Editor un `INSERT` de los ejemplos al final de `schema.sql`, con `role` igual a `ceo` o `tecnico`.
5. Copia el **Project URL** y la **publishable key** (o la antigua `anon` key) a `js/supabase-config.js`. No uses ni publiques la `service_role` key.
6. Publica el sitio. El CEO verá todas las órdenes y podrá asignarlas; los técnicos solo verán las órdenes asignadas a su cuenta.
7. En **Authentication → URL Configuration**, agrega `https://slocaso1981.github.io/multiservicios-rfa/restablecer-contrasena.html` a **Redirect URLs**. En el acceso del panel, el enlace **¿Olvidaste tu contraseña?** envía el correo de recuperación y esta página permite guardar la nueva clave.

La página pública de órdenes guarda el registro en Supabase y abre WhatsApp con el folio. Si Supabase no está configurado o falla la conexión, informa que la orden no se guardó y conserva un enlace para enviar el resumen por WhatsApp.
