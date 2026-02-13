/**
 * Central API configuration to handle switching between localhost and VM environments.
 * It automatically uses the current hostname (e.g., localhost or 100.111.208.31).
 */
export const API_BASE_URL = `http://${window.location.hostname}:3001/api`

export default API_BASE_URL
