/**
 * A stand-in for React's JSX runtime (see react.js): an element is just { type, props }, so js/diagrams.js
 * can find the scene a kit component passes to <SceneCanvas scene={...} />.
 */
import { Fragment } from './react.js';

export const jsx = (type, props) => ({ type, props: props ?? {} });
export const jsxs = jsx;
export const jsxDEV = jsx;
export { Fragment };
