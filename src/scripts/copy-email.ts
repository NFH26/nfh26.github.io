/** "Copy address" button. Falls back to selecting the address if the clipboard is blocked. */

export function initCopyEmail(button: HTMLButtonElement, address: HTMLElement): void {
  const idle = button.textContent ?? 'Copy address';

  const flash = (text: string): void => {
    button.textContent = text;
    window.setTimeout(() => {
      button.textContent = idle;
    }, 2200);
  };

  const selectAddress = (): void => {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    flash('Address selected');
  };

  button.addEventListener('click', () => {
    const text = address.textContent?.trim() ?? '';
    if (!navigator.clipboard) {
      selectAddress();
      return;
    }
    navigator.clipboard.writeText(text).then(() => flash('Copied'), selectAddress);
  });
}
