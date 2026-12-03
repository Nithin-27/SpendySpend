// ============================================================
//  confirm.js — a promise-based in-app confirm (no window.confirm).
//  Usage:  if (await confirmDialog({ title, message, confirmLabel, danger })) { ... }
//  <ConfirmHost/> (rendered once) shows the dialog and resolves the promise.
// ============================================================

let opener = null;

export function registerConfirm(fn) { opener = fn; }

export function confirmDialog(opts) {
  if (!opener) return Promise.resolve(false);
  return opener(opts);
}
