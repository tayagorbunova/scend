export function isFocusLost() {
  return document.activeElement === null || document.activeElement === document.body;
}
