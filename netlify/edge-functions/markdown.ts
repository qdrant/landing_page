// Serves Markdown to any client that asks for it, such as curl or python-requests,
// which Netlify does not classify as agents, so agents.ts never sees them.
import type { Config } from "https://edge.netlify.com";
import { markdownFor } from "./agents.ts";

export default (request: Request) => markdownFor(request);

export const config: Config = {
  path: "/*",
  header: { accept: "text/markdown" },
  onError: "bypass",
};
