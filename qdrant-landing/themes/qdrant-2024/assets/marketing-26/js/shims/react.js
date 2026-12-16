/**
 * A stand-in for React, for kit modules that marketing-26 imports unmodified (the canvas diagrams in
 * qdrant-brand-kit web/visuals/diagrams, the dust patterns). Those modules only use React to wrap a plain scene object
 * in a component; marketing-26 never renders the component, it reads the scene out of it (js/diagrams.js). So the
 * hooks do nothing, unless a caller asks for them with withHooks(): then the refs a component makes and the effects it
 * asks for are handed back, so the caller can point the refs at its own elements and run the effects (a pattern's
 * pointer handling, js/page-space.js). Wired in through js.Build's `shims` (partials/marketing-26/scripts.html).
 */
const noop = () => {};
let record = null;
export const useEffect = (fn) => {
  record?.effects.push(fn);
};
export const useLayoutEffect = useEffect;
export const useRef = (value = null) => {
  const ref = { current: value };
  record?.refs.push(ref);
  return ref;
};
export const useState = (value) => {
  const state = typeof value === 'function' ? value() : value;
  record?.states.push(state);
  return [state, noop];
};
// The server's snapshot is never asked for: the page is in the browser (the kit's useReducedMotion).
export const useSyncExternalStore = (subscribe, getSnapshot) => getSnapshot();
export const useMemo = (fn) => fn();
export const useCallback = (fn) => fn;
export const useId = () => '';
export const createContext = (value) => ({ Provider: ({ children }) => children, _value: value });
export const useContext = (context) => context?._value;
export const Fragment = Symbol.for('qd.fragment');
// A lazily loaded part renders nothing: what the kit loads that way is a product part (the deploy stage's RAM chart),
// which marketing-26 never draws (product-stub.js). Suspense passes its children through.
export const lazy = () => () => null;
export const Suspense = ({ children }) => children;

/**
 * Calls render() (a kit component called as a function) and returns what it returned, with the refs it made, the
 * effects it asked for, and the initial values of its states, in order (a stage's state holds its setMode,
 * js/diagram-stages.js). Running an effect returns its cleanup, if any.
 */
export function withHooks(render) {
  const outer = record;
  record = { refs: [], effects: [], states: [] };
  try {
    const element = render();
    return { element, refs: record.refs, effects: record.effects, states: record.states };
  } finally {
    record = outer;
  }
}

export default { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useMemo, useCallback, useId, createContext, useContext, Fragment, lazy, Suspense };
