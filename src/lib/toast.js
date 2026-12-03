// ============================================================
//  toast.js — a tiny in-app toast bus (no window.alert).
//  Call showToast('message', 'error'|'success'|'info') from anywhere;
//  <ToastHost/> (rendered once) displays it.
// ============================================================

let listeners = [];

export function showToast(message, type = 'info') {
  const toast = { id: Date.now() + Math.random(), message, type };
  listeners.forEach((l) => l(toast));
}

export function onToast(cb) {
  listeners.push(cb);
  return () => { listeners = listeners.filter((l) => l !== cb); };
}
