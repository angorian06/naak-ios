/* Naak çevrimdışı Web Audio ses motoru. Dış dosya gerektirmez, sessize alma localStorage'da saklanır. */
(function (root) {
  const KEY = "naak-ses";
  let enabled = true;
  try {
    const s = localStorage.getItem(KEY);
    if (s === "0") enabled = false;
  } catch (e) {}

  let ctx = null, master = null, noiseBuf = null;

  function boot() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.55;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    } catch (e) { return null; }
  }

  function unlock() {
    if (!enabled) return;
    const c = boot();
    if (c && c.state === "suspended") c.resume().catch(() => {});
  }
  if (typeof document !== "undefined") {
    for (const ev of ["pointerdown", "touchstart", "click"]) {
      document.addEventListener(ev, unlock, { passive: true, capture: true });
    }
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      try {
        if (document.hidden && ctx.state === "running") ctx.suspend().catch(() => {});
        else if (!document.hidden && enabled && ctx.state === "suspended") ctx.resume().catch(() => {});
      } catch (e) {}
    });
  }

  function getNoise(c) {
    if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
    const len = c.sampleRate, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf = buf);
  }

  function tone(c, type, f0, f1, dur, vol, delay, filtHz) {
    const t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (filtHz) {
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(filtHz, t0);
      o.connect(f); f.connect(g);
    } else {
      o.connect(g);
    }
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noise(c, dur, vol, delay, fType, f0, f1, q) {
    const t0 = c.currentTime + (delay || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = getNoise(c);
    f.type = fType || "bandpass";
    f.frequency.setValueAtTime(Math.max(40, f0 || 1000), t0);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    if (q) f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.01, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.4, dur + 0.02);
  }

  function run(fn) {
    if (!enabled) return;
    const c = boot();
    if (!c) return;
    try { fn(c); } catch (e) {}
  }

  const api = {
    on: () => enabled,
    set(v) {
      enabled = !!v;
      try { localStorage.setItem(KEY, enabled ? "1" : "0"); } catch (e) {}
      if (!enabled && ctx && ctx.state === "running") {
        try { ctx.suspend().catch(() => {}); } catch (e) {}
      } else if (enabled) {
        api.tap();
      }
      return enabled;
    },
    toggle() { return api.set(!enabled); },
    tap() {
      run(c => {
        tone(c, "triangle", 920, 440, 0.048, 0.14);
        noise(c, 0.028, 0.09, 0, "bandpass", 2400, 1400, 2.2);
      });
    },
    step() {
      run(c => {
        tone(c, "sine", 165, 76, 0.085, 0.2);
        noise(c, 0.06, 0.07, 0.005, "lowpass", 900, 320, 1);
      });
    },
    hit(dmg, big) {
      run(c => {
        const k = Math.min(1.35, 0.78 + (dmg || 25) / 80 + (big ? 0.18 : 0));
        tone(c, "sine", big ? 128 : 165, 38, 0.18, 0.36 * Math.min(1.1, k));
        tone(c, "triangle", 280, 72, 0.11, 0.18);
        noise(c, 0.11, 0.24 * Math.min(1.15, k), 0, "bandpass", 1500, 360, 0.9);
      });
    },
    bite() {
      run(c => {
        noise(c, 0.045, 0.22, 0, "bandpass", 2100, 750, 1.4);
        tone(c, "triangle", 260, 92, 0.07, 0.22, 0);
        noise(c, 0.06, 0.26, 0.055, "bandpass", 1700, 520, 1.2);
        tone(c, "sine", 190, 62, 0.1, 0.26, 0.055);
      });
    },
    defend() {
      run(c => {
        tone(c, "triangle", 330, 340, 0.18, 0.18, 0);
        tone(c, "triangle", 495, 500, 0.22, 0.15, 0.045);
        tone(c, "sine", 145, 95, 0.11, 0.18, 0);
      });
    },
    miss() {
      run(c => {
        noise(c, 0.17, 0.16, 0, "bandpass", 520, 1750, 1.8);
        tone(c, "sine", 420, 260, 0.12, 0.08, 0.02);
      });
    },
    ability() {
      run(c => {
        tone(c, "sawtooth", 185, 390, 0.17, 0.12, 0, 950);
        tone(c, "triangle", 278, 524, 0.24, 0.16, 0.07, 1500);
        noise(c, 0.14, 0.08, 0.03, "bandpass", 900, 1800, 1.2);
      });
    },
    poison() {
      run(c => {
        noise(c, 0.22, 0.13, 0, "highpass", 2400, 4200, 1);
        tone(c, "sine", 420, 660, 0.07, 0.09, 0.03);
        tone(c, "sine", 520, 790, 0.07, 0.08, 0.11);
      });
    },
    heal() {
      run(c => {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((f, i) => tone(c, "sine", f, f * 1.01, 0.2, 0.15, i * 0.065));
      });
    },
    die() {
      run(c => {
        tone(c, "triangle", 220, 58, 0.3, 0.26, 0);
        noise(c, 0.26, 0.18, 0.05, "lowpass", 720, 180, 0.8);
      });
    },
    turn() {
      run(c => {
        tone(c, "triangle", 587.33, 587.33, 0.13, 0.11, 0);
        tone(c, "sine", 880, 880, 0.18, 0.1, 0.07);
      });
    },
    win() {
      run(c => {
        const seq = [[523.25, 0, 0.18], [659.25, 0.11, 0.18], [783.99, 0.22, 0.22], [1046.5, 0.34, 0.42]];
        seq.forEach(([f, d, len]) => {
          tone(c, "triangle", f, f, len, 0.17, d);
          tone(c, "sine", f * 0.5, f * 0.5, len, 0.1, d);
        });
      });
    },
    lose() {
      run(c => {
        const seq = [[392, 0, 0.2], [311.13, 0.15, 0.22], [261.63, 0.31, 0.38]];
        seq.forEach(([f, d, len]) => tone(c, "triangle", f, f * 0.985, len, 0.15, d));
      });
    }
  };

  root.NaakSes = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
