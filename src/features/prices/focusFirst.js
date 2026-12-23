/**
 * Marks the control that takes the focus when its sheet opens: the browser
 * gives it the focus as the dialog opens (ALG-05, ALG-07). The mark is set
 * before the sheet opens, which a focus call at mount could not do.
 * @param {HTMLElement|null} element The control, or null when it leaves.
 */
export function focusFirst(element) {
  element?.setAttribute("autofocus", "");
}
