/** Smoothly folds a row away, then calls `onDone` so React can remove it. */
export function collapse(row: HTMLElement, onDone: () => void) {
  row.style.maxHeight = `${row.offsetHeight}px`;
  row.style.overflow = "hidden";
  void row.offsetHeight;
  row.style.transition =
    "opacity .22s var(--ease), transform .22s var(--ease), max-height .3s var(--ease), margin .3s var(--ease), padding .3s var(--ease)";
  requestAnimationFrame(() => {
    Object.assign(row.style, {
      opacity: "0",
      transform: "translateX(10px)",
      maxHeight: "0px",
      marginTop: "0px",
      marginBottom: "0px",
      paddingTop: "0px",
      paddingBottom: "0px",
    });
  });
  row.addEventListener("transitionend", function handler(e) {
    if (e.propertyName !== "max-height") return;
    row.removeEventListener("transitionend", handler);
    onDone();
  });
}
