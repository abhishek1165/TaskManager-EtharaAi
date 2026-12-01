export const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Older profiles return an uploads path; populated user records can contain just the filename.
export function avatarUrl(value) {
  if (!value || /^(?:https?:\/\/|blob:|data:)/i.test(value)) return value;
  const apiOrigin = new URL(apiBaseUrl, window.location.origin).origin;
  const path = value.replace(/^\/+/, '');
  return new URL(path.startsWith('uploads/') ? path : 'uploads/avatars/' + path, apiOrigin).href;
}
