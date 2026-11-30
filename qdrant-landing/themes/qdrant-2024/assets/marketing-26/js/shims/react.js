/**
 * A stand-in for React, for kit modules that marketing-26 imports unmodified (the canvas diagrams in
 * qdrant-brand-kit web/visuals/diagrams). Those modules only use React to wrap a plain scene object in a
 * component; marketing-26 never renders the component, it reads the scene out of it (js/diagrams.js). So the
 * hooks do nothing. Wired in through js.Build's `shims` (partials/marketing-26/scripts.html).
 */
const noop = () => {};
export const useEffect = noop;
export const useLayoutEffect = noop;
export const useRef = (value = null) => ({ current: value });
export const useState = (value) => [typeof value === 'function' ? value() : value, noop];
export const useMemo = (fn) => fn();
export const useCallback = (fn) => fn;
export const useId = () => '';
export const Fragment = Symbol.for('qd.fragment');
export default { useEffect, useLayoutEffect, useRef, useState, useMemo, useCallback, useId, Fragment };
