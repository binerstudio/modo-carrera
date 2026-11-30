/* ===== MODO CARRERA · ETAPA 7 · conexión con Supabase =====
   Acá van SOLO la URL del proyecto y la clave pública (publishable). Es pública a propósito: lo que protege los datos
   son las reglas de seguridad de la base (Row Level Security), no esta clave. NUNCA poner acá la service_role ni otra
   clave secreta (la prueba tests/online-sin-cuenta.mjs revisa que no haya ninguna en el juego).
   google: true solo cuando el inicio con Google esté configurado en Supabase (Authentication → Providers → Google). */
window.MC_NUBE_CONFIG = {
  url: 'https://jeccovucmdjnyokhhpzb.supabase.co',
  clave: 'sb_publishable_VMiPg0yPTw7rPEv3Fiuirw_kM9HT4i1',
  google: false
};
