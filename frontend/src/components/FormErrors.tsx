"use client";

import { useEffect } from "react";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function message(el: Field) {
  const v = el.validity;
  const group = el.closest<HTMLElement>("[data-error-group]")?.dataset.errorGroup;
  if (group && v.valueMissing) return group;
  const label = (el.labels?.[0]?.textContent || el.getAttribute("aria-label") || "This field").replace(/\s*\(optional\)\s*/i, "").trim();
  if (v.valueMissing) return el instanceof HTMLSelectElement ? `Please choose ${label.toLowerCase()}.` : `${label} is required.`;
  if (v.typeMismatch && el.type === "email") return "Enter a valid email address, like name@email.com.";
  if (v.typeMismatch) return `Enter a valid ${label.toLowerCase()}.`;
  if (v.tooShort) return `${label} needs at least ${(el as HTMLInputElement).minLength} characters.`;
  if (v.rangeUnderflow || v.rangeOverflow) return `Choose a ${label.toLowerCase()} within the allowed range.`;
  if (v.patternMismatch) return el.title || `Check the format of ${label.toLowerCase()}.`;
  return el.validationMessage;
}

function slot(el: Field) {
  const group = el.closest<HTMLElement>("[data-error-group]");
  const anchor = group ?? (el.parentElement?.classList.contains("relative") ? el.parentElement : el);
  let box = anchor.nextElementSibling as HTMLElement | null;
  if (!box?.classList.contains("field-error")) {
    box = document.createElement("p");
    box.className = "field-error";
    box.setAttribute("role", "alert");
    box.id = `${(group ? group.id || "group" : el.id || el.name) || "f"}-${Math.random().toString(36).slice(2, 7)}-error`;
    if (group?.dataset.errorTone === "light") box.classList.add("field-error-light");
    anchor.insertAdjacentElement("afterend", box);
  }
  return box;
}

/**
 * Replaces the browser's native validation bubbles with on-brand inline messages, for every form on the site.
 * Native `required`, `type="email"` etc. still decide what's valid; only the presentation changes.
 */
export function FormErrors() {
  useEffect(() => {
    let focused = false;
    const onInvalid = (e: Event) => {
      const el = e.target as Field;
      if (!(el instanceof HTMLElement) || !("validity" in el)) return;
      e.preventDefault(); // no native bubble
      const box = slot(el);
      box.textContent = message(el);
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", box.id);
      if (!focused) {
        focused = true;
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        requestAnimationFrame(() => (focused = false));
      }
    };
    const clear = (e: Event) => {
      const el = e.target as Field;
      if (!(el instanceof HTMLElement) || el.getAttribute("aria-invalid") !== "true" || !el.checkValidity?.()) return;
      el.removeAttribute("aria-invalid");
      const id = el.getAttribute("aria-describedby");
      const group = el.closest("[data-error-group]");
      if (group && group.querySelector('[aria-invalid="true"]:not(:valid)')) return;
      if (id) document.getElementById(id)?.remove();
      group?.querySelectorAll('[aria-invalid="true"]').forEach((x) => x.removeAttribute("aria-invalid"));
      el.removeAttribute("aria-describedby");
    };
    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", clear, true);
    document.addEventListener("change", clear, true);
    return () => {
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", clear, true);
      document.removeEventListener("change", clear, true);
    };
  }, []);
  return null;
}
