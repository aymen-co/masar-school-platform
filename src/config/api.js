// Base URL for the API. In development the Vite proxy forwards /api to the
// Express server, so the default works without configuration.
export const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Requests give up after this long so a missing API surfaces quickly.
export const REQUEST_TIMEOUT_MS = 8000;
