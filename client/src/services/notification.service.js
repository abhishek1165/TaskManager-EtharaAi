import api from './api';

export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  clearAll: () => api.delete('/notifications/clear-all'),
};

// Use fetch so the stream authenticates with the same bearer token as the inbox.
export function subscribeToInbox(token, onChange) {
  const controller = new AbortController();
  let reconnect;
  async function connect() {
    try {
      const response = await fetch(api.getUri({ url: '/notifications/stream' }), {
        headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream' },
        signal: controller.signal,
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/event-stream')) {
        await response.body?.cancel();
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      while (!controller.signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const frames = buffer.split('\n\n');
        buffer = frames.pop();
        if (frames.includes('data: refresh') && !controller.signal.aborted) onChange();
      }
    } catch {
      // The regular inbox refresh continues while the stream reconnects.
    } finally {
      if (!controller.signal.aborted) reconnect = setTimeout(connect, 10000);
    }
  }
  connect();
  return () => {
    controller.abort();
    clearTimeout(reconnect);
  };
}
