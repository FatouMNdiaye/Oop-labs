// A tiny list of "the board changed" listeners, so a screen never imports another screen.
const listeners: (() => void)[] = [];

export function onBoardChange(listener: () => void): void {
  listeners.push(listener);
}

export function notifyBoardChange(): void {
  for (const listener of listeners) {
    listener();
  }
}
