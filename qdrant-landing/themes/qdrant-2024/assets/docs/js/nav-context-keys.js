// Shared by nav-intent.js (bundled into documentation.js) and learn-context.js
// (inlined on Learn pages). See README, "Learning content in the Develop,
// Deploy, and Ecosystem sidebars".

// The link the reader just followed: {path, tab, group}. Single use: the next
// document reads it and deletes it.
export const INTENT_KEY = 'qdrant:docsNavIntent';

// The tab a Learn page was shown in, per path, so reload and Back restore it
// even after another script replaces history.state.
export const contextKey = (path) => `qdrant:docsContext:${path}`;

export const TABS = ['develop', 'deploy', 'ecosystem'];
