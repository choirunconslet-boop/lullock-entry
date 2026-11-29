// Screenshot staging: ?shot=start|play|end (with &seed=1) paints one fixed
// scene of the app's own code, twice, then sets window.__shotReady — the
// same pattern the kit's starter uses, so screenshots are real renders.
//   start — the puzzle near its start, bright, piece far from its target
//   play  — mid-session, the piece halfway round, the scene half dimmed
//   end   — the closing breathing cue, dimmest, mid-breath
export function stageShot(name, puzzle, breath) {
  if (name === 'start') {
    puzzle.setProgress(0);
    return { screen: 'play', progress: 0, breath: null };
  }
  if (name === 'play') {
    puzzle.setProgress(0.55);
    return { screen: 'play', progress: 0.55, breath: null };
  }
  if (name === 'end') {
    puzzle.setProgress(1);
    breath.begin();
    // Advance to the middle of the first slow breath in.
    breath.update(2);
    return { screen: 'breath', progress: 1, breath };
  }
  return null;
}
