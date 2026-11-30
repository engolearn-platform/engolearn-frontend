import assert from "node:assert/strict";
import test from "node:test";
import { createLessonAudioPlayback, playableLessonMediaUrl } from "../src/features/topic/utils/topic-audio-playback.ts";

class FakeAudio extends EventTarget {
  src = "";
  played = [];
  pauses = 0;
  playResult = () => Promise.resolve();
  load() {}
  play() { this.played.push(this.src); return this.playResult(); }
  pause() { this.pauses++; }
  end() { this.dispatchEvent(new Event("ended")); }
  fail() { this.dispatchEvent(new Event("error")); }
}
function fixture() {
  const audio = new FakeAudio();
  const states = [];
  return { audio, states, player: createLessonAudioPlayback(audio, state => states.push(state)) };
}
test("plays every turn in order including repeated URLs", () => {
  const { audio, states, player } = fixture();
  player.start(["one", "one", "two"]);
  assert.deepEqual(audio.played, ["one"]);
  audio.end(); audio.end(); audio.end();
  assert.deepEqual(audio.played, ["one", "one", "two"]);
  assert.deepEqual(states, ["playing", "idle"]);
  player.dispose();
});
test("single audio interrupts a dialogue and stale ended events do not advance it", () => {
  const a = fixture(), b = fixture();
  a.player.start(["one", "two"]);
  b.player.start(["single"]);
  a.audio.end();
  assert.deepEqual(a.audio.played, ["one"]);
  assert.equal(a.states.at(-1), "idle");
  assert.ok(a.audio.pauses > 0);
  b.player.stop(); b.audio.end();
  assert.deepEqual(b.audio.played, ["single"]);
  a.player.dispose(); b.player.dispose();
});
test("failure stops the sequence, restart works, and disposal prevents further turns", () => {
  const { audio, states, player } = fixture();
  player.start(["one", "two"]);
  audio.fail(); audio.end();
  assert.deepEqual(audio.played, ["one"]);
  assert.equal(states.at(-1), "failed");
  player.start(["one", "two"]);
  player.dispose(); audio.end();
  assert.deepEqual(audio.played, ["one", "one"]);
});
test("late rejection from interrupted audio cannot report a failure", async () => {
  const { audio, states, player } = fixture();
  let reject;
  audio.playResult = () => new Promise((_, r) => { reject = r; });
  player.start(["one"]);
  player.stop();
  reject(new Error("aborted"));
  await Promise.resolve();
  assert.deepEqual(states, ["playing", "idle"]);
  player.dispose();
});
test("only valid HTTP(S) sources are playable", () => {
  assert.equal(playableLessonMediaUrl("https://example.com/a.wav"), "https://example.com/a.wav");
  for (const url of [null, "", "topic-media:x:y", "javascript:alert(1)", "/relative.wav"]) assert.equal(playableLessonMediaUrl(url), undefined);
});
