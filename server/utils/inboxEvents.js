const { EventEmitter } = require('node:events');

const inboxEvents = new EventEmitter();

function watchInbox(req, res) {
  const recipient = String(req.user._id);
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'X-Accel-Buffering': 'no',
  });
  const changed = () => res.write('data: refresh\n\n');
  inboxEvents.on(recipient, changed);
  changed(); // Synchronize after every connection, including reconnects.
  const heartbeat = setInterval(() => res.write(': keepalive\n\n'), 20000);
  res.on('close', () => {
    clearInterval(heartbeat);
    inboxEvents.off(recipient, changed);
  });
}

function inboxChanged(recipient) {
  inboxEvents.emit(String(recipient));
}

module.exports = { watchInbox, inboxChanged };
