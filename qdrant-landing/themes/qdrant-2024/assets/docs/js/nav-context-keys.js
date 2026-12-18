// Shared by nav-intent.js (bundled into documentation.js), learn-context.js
// (inlined on Learn pages), and the scripts that update history.state.
// See README, "Learning Content: Hosted in Learn, Listed Everywhere".

// The link the reader just followed: {path, tab}. The next Learn page reads it
// and deletes it. Other pages ignore it, and it only matches its own path.
export const INTENT_KEY = 'qdrant:docsNavIntent';

export const TABS = ['develop', 'deploy', 'ecosystem'];

// history.state for a same-document URL update (a filter or a heading link)
// that keeps the tab this history entry was shown in.
export const keepContextState = () => {
  const context = window.history.state && window.history.state.docsContext;
  return context ? { docsContext: context } : null;
};
