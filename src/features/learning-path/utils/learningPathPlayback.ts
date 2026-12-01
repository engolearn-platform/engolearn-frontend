type PlaybackOwner = { id: symbol; pause: () => void };

let owner: PlaybackOwner | undefined;

export function claimLearningPathPlayback(id: symbol, pause: () => void) {
  const previous = owner;
  owner = { id, pause };
  if (previous && previous.id !== id) previous.pause();
}

export function ownsLearningPathPlayback(id: symbol) {
  return owner?.id === id;
}

export function releaseLearningPathPlayback(id: symbol) {
  if (ownsLearningPathPlayback(id)) owner = undefined;
}
