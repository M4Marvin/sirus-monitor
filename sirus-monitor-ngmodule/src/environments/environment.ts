export function getApiUrl(): string {
  // config.js is generated at container start from config.js.template via envsubst.
  // `||` (not `??`) so an unset SIRUS_API_URL (rendered as "") falls back to the default.
  return (window as any).__SIRUS_CONFIG__?.apiUrl || 'http://127.0.0.1:4000/api';
}