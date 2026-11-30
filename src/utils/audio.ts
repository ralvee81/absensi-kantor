export function playSuccessBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
    gain1.gain.setValueAtTime(0.18, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.18);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // Abaikan jika Web Audio diblokir browser
  }
}

export function playErrorBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.setValueAtTime(180, now + 0.12);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 400);
  } catch {
    // Abaikan jika Web Audio diblokir browser
  }
}

export function triggerSuccessVibration(): void {
  try {
    if ("vibrate" in navigator) {
      navigator.vibrate([100, 50, 120]);
    }
  } catch {
    // Abaikan jika getar tidak didukung
  }
}

export function triggerErrorVibration(): void {
  try {
    if ("vibrate" in navigator) {
      navigator.vibrate([220]);
    }
  } catch {
    // Abaikan jika getar tidak didukung
  }
}
