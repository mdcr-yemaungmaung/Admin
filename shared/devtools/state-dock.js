/* Minimal StateDock stub for standalone Admin Console */
const StateDock = (() => {
  const registry = {};
  let currentStates = null;

  function init() {}
  function register(id, states) { registry[id] = states; }
  function setStates(states) { currentStates = states; }
  function refresh() { return currentStates; }

  return { init, register, setStates, refresh };
})();
window.StateDock = StateDock;
