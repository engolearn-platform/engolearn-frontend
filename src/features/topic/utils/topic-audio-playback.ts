type PlaybackState = "idle" | "playing" | "failed";

let activeStop: (() => void) | undefined;

export function playableLessonMediaUrl(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function createLessonAudioPlayback(audio: HTMLAudioElement, onState: (state: PlaybackState) => void) {
  let queue: readonly string[] = [];
  let index = 0;
  let generation = 0;
  let running = false;

  function clear() {
    generation++;
    running = false;
    if (activeStop === stop) activeStop = undefined;
    audio.pause();
  }
  function stop() {
    clear();
    onState("idle");
  }
  function fail() {
    clear();
    onState("failed");
  }
  function playCurrent() {
    const token = ++generation;
    // Set src even for repeated URLs so every dialogue turn plays from the beginning.
    audio.src = queue[index];
    audio.load();
    void audio.play().catch(() => {
      if (running && token === generation) fail();
    });
  }
  function ended() {
    if (!running) return;
    index++;
    if (index >= queue.length) stop();
    else playCurrent();
  }
  function error() {
    if (running) fail();
  }
  audio.addEventListener("ended", ended);
  audio.addEventListener("error", error);

  return {
    start(sources: readonly string[]) {
      if (!sources.length) return;
      activeStop?.();
      queue = sources;
      index = 0;
      running = true;
      activeStop = stop;
      onState("playing");
      playCurrent();
    },
    stop,
    dispose() {
      clear();
      audio.removeEventListener("ended", ended);
      audio.removeEventListener("error", error);
    },
  };
}
