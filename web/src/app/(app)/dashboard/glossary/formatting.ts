export const HIGHLIGHT = "#514d2a";

export type Format = "bold" | "underline" | "highlight" | "clear";

function unwrap(element: Element) {
  element.replaceWith(...element.childNodes);
}

function wrap(range: Range, element: HTMLElement) {
  try {
    range.surroundContents(element);
  } catch {
    // The selection crosses element borders.
    element.appendChild(range.extractContents());
    range.insertNode(element);
  }
}

/** Applies or removes formatting on the selected part of the editor. */
export function applyFormat(editor: HTMLElement, command: Format, range: Range, color = HIGHLIGHT) {
  if (command === "clear") {
    const text = range.extractContents().textContent ?? "";
    range.insertNode(document.createTextNode(text));
    return;
  }

  const container = range.commonAncestorContainer;
  const parent = container.nodeType === Node.TEXT_NODE ? container.parentElement : (container as HTMLElement);
  const inside = !!parent && editor.contains(parent);

  if (command === "highlight") {
    if (inside && parent.matches("mark.term-mark")) {
      if (parent.dataset.color === color) unwrap(parent);
      else {
        parent.dataset.color = color;
        parent.style.background = color;
      }
      return;
    }
    const mark = document.createElement("mark");
    mark.className = "term-mark";
    mark.dataset.color = color;
    mark.style.background = color;
    wrap(range, mark);
    return;
  }

  const tag = command === "bold" ? "strong" : "u";
  // Already formatted this way: toggle it off instead of nesting.
  if (inside && parent.tagName.toLowerCase() === tag && parent !== editor) unwrap(parent);
  else wrap(range, document.createElement(tag));
}
