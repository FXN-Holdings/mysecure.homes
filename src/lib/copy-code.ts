/**
 * A block of discount codes: anything inside with `data-code` copies its code when pressed. A link still opens its store,
 * so one press can do both. `[data-label]` in the same `[data-coupon]` says what happened, `[data-status]` says it aloud.
 */
export function defineCodeCopy(tag: string) {
  if (customElements.get(tag)) return;
  customElements.define(
    tag,
    class extends HTMLElement {
      connectedCallback() {
        this.addEventListener("click", async (event) => {
          const pressed = (event.target as Element).closest<HTMLElement>("[data-code]");
          if (!pressed) return;
          const label = (pressed.closest("[data-coupon]") ?? pressed).querySelector(
            "[data-label]",
          )!;
          const code = pressed.dataset.code!;
          let said = `Code ${code} copied`;
          try {
            await navigator.clipboard.writeText(code);
            label.textContent = "Copied";
          } catch {
            // No clipboard access: select the code, so it can be copied by hand.
            getSelection()?.selectAllChildren(label.previousElementSibling!);
            label.textContent = "Selected";
            said = `Code ${code} selected`;
          }
          this.querySelector("[data-status]")!.textContent = said;
          setTimeout(() => (label.textContent = "Copy"), 2500);
        });
      }
    },
  );
}
