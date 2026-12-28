// Use the same origin in production so the frontend can be served from the
// middleware server's LAN IP without hard-coding localhost or Tailscale.
export const BASE_URL = import.meta.env.VITE_MIDDLEWARE_BASE_URL || ''
