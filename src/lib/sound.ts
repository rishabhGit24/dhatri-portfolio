/** The one AudioContext for page music. It is only made once a page asks for it. */
let context: AudioContext | null = null;

export function soundContext(): AudioContext {
  context ??= new AudioContext();
  return context;
}

/** Browsers only allow sound after a click, tap or key press: call this from one. */
export function unlockSound(): void {
  const ctx = soundContext();
  if (ctx.state !== 'running') ctx.resume().catch(() => undefined);
}
