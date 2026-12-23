export class Conductor {
  constructor(options = {}) {
    this.bpm = options.bpm ?? 80;
    this.beatsPerBar = options.beatsPerBar ?? 4;
    this.audioFilepath = options.audioFilepath ?? "resources/audio/happy.mp3";

    this.pulseShape = options.pulseShape ?? 1.6;

    this.loop = options.loop ?? true;

    this.secondsPerBeat = 60 / this.bpm;

    // Section Timeline
    this.sections = options.timeline ?? [
      { name: "intro",        bars: 4, intensity: 0.30, singers: [] },
      { name: "verse1",       bars: 8, intensity: 0.50, singers: [0] },
      { name: "prechorus1",   bars: 4, intensity: 0.70, singers: [0] },
      { name: "chorus1",      bars: 8, intensity: 1.00, singers: [0, 1, 2, 3] },
      { name: "verse2",       bars: 8, intensity: 0.50, singers: [1] },
      { name: "prechorus2",   bars: 4, intensity: 0.70, singers: [1] },
      { name: "chorus2",      bars: 8, intensity: 1.00, singers: [0, 1, 2, 3] },
      { name: "bridge",       bars: 8, intensity: 0.60, singers: [2] },
      { name: "finalchorus",  bars: 8, intensity: 1.00, singers: [0, 1, 2, 3] },
      { name: "outro",        bars: 4, intensity: 0.30, singers: [] },
    ];

    // Singing Schedule
    this.singSchedule = options.singSchedule ?? [
      // 0: guitarist
      [[32, 43], [89, 100], [124, 137], [163, 179]],
      // 1: bassist
      [[19, 32], [43, 55], [67, 84], [100, 111], [151, 163]],
      // 2: keyboardist
      [[8, 19], [55, 67], [111, 124], [137, 151]],
      [],
    ];

    // Instrument Start Schedule
    this.instrumentStart = options.instrumentStart ?? [
      0,
      8,
      8,
      2
    ];

    let beatCursor = 0;
    for (const s of this.sections) {
      const beats = s.bars * this.beatsPerBar;
      s.startBeat = beatCursor;
      s.endBeat = beatCursor + beats;
      s.startTime = s.startBeat * this.secondsPerBeat;
      s.endTime = s.endBeat * this.secondsPerBeat;
      beatCursor += beats;
    }
    this.totalBeats = beatCursor;
    this.totalDuration = this.totalBeats * this.secondsPerBeat;

    // Audio
    this.audio = null;
    this._audioPlaying = false;
    if (typeof Audio !== "undefined") {
      this.audio = new Audio();
      this.audio.src = this.audioFilepath;
      this.audio.preload = "auto";
      this.audio.addEventListener("ended", () => {
        this._audioPlaying = false;
      });
      this.audio.addEventListener("error", () => {
        this._audioPlaying = false;
        // DEBUG
        const err = this.audio.error;
        console.error(
          `[Conductor] audio failed to load "${this.audioFilepath}" — error code ${err && err.code}`,
          err
        );
      });
      // DEBUG
      this.audio.addEventListener("canplay", () => {
        console.log(
          `[Conductor] audio found & ready: "${this.audioFilepath}" (duration ${this.audio.duration.toFixed(1)}s)`
        );
      });
    }

    // Timing Variables
    this.running = options.autostart ?? false;
    this._clock = 0;

    this.time = 0;
    this.beatFloat = 0;
    this.beat = 0;
    this.beatPhase = 0;
    this.beatPulse = 1;
    this.onBeat = false;
    this.bar = 0;
    this.barPhase = 0;
    this.section = this.sections[0];
    this.sectionIndex = 0;
    this.intensity = this.section.intensity;

    this._prevBeatInt = 0;
  }

  // Begin, Pause, Resume, Reset
  async start() {
    this.running = true;
    if (this.audio) {
      await this.audio.play();
      this._audioPlaying = true;
    }
  }

  pause() {
    this.running = false;
    if (this.audio && this._audioPlaying) this.audio.pause();
  }

  toggle() {
    if (this.running) this.pause();
    else this.start();
  }

  // Set volume
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.audio) this.audio.volume = this.volume;
  }

  // Singing
  isSinging(i) {
    const intervals = this.singSchedule[i];
    if (!intervals) return false;
    const t = this.time;
    for (const [start, end] of intervals) {
      if (t >= start && t < end) return true;
    }
    return false;
  }

  singSettle(i, lead = 1.5, release = 0.8) {
    const intervals = this.singSchedule[i];
    if (!intervals) return 0;
    const t = this.time;
    let best = 0;
    for (const [start, end] of intervals) {
      let f;
      if (t < start) f = 1 - (start - t) / lead;
      else if (t <= end) f = 1;
      else f = 1 - (t - end) / release;
      if (f > best) best = f;
    }
    best = Math.max(0, Math.min(1, best));
    return best * best * (3 - 2 * best);
  }

  instrumentSettle(i, ramp = 0.6) {
    const start = this.instrumentStart && this.instrumentStart[i];
    if (start == null) return 1;
    const t = this.time;
    if (t < start) return 0;
    let f = ramp > 0 ? (t - start) / ramp : 1;
    f = Math.max(0, Math.min(1, f));
    return f * f * (3 - 2 * f);
  }

  _sectionAtBeat(beatFloat) {
    for (let i = this.sections.length - 1; i >= 0; i--) {
      if (beatFloat >= this.sections[i].startBeat) return i;
    }
    return 0;
  }

  update(dt) {
    if (this.running) {
      const usingAudio =
        this.audio &&
        this._audioPlaying &&
        !this.audio.paused &&
        !this.audio.ended &&
        this.audio.currentTime > 0;

      if (usingAudio) {
        this._clock = this.audio.currentTime;
      } else {
        this._clock += dt;
        if (this.loop && this.totalDuration > 0 && this._clock >= this.totalDuration)
          this._clock -= this.totalDuration;
      }
    }

    this.time = this._clock;

    // Beats
    this.beatFloat = this.time / this.secondsPerBeat;
    this.beat = Math.floor(this.beatFloat);
    this.beatPhase = this.beatFloat - this.beat;

    const raisedCos = 0.5 + 0.5 * Math.cos(this.beatPhase * Math.PI * 2);
    this.beatPulse = Math.pow(raisedCos, this.pulseShape);
    this.onBeat = this.beat !== this._prevBeatInt;
    this._prevBeatInt = this.beat;

    // Bars
    this.bar = Math.floor(this.beatFloat / this.beatsPerBar);
    this.barPhase = (this.beatFloat / this.beatsPerBar) - this.bar;

    // Section
    const wrappedBeat = this.totalBeats > 0 ? this.beatFloat % this.totalBeats : this.beatFloat;
    this.sectionIndex = this._sectionAtBeat(wrappedBeat);
    this.section = this.sections[this.sectionIndex];
    this.intensity = this.section.intensity;
  }

  finalize() {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = "";
      this.audio = null;
    }
  }
}
