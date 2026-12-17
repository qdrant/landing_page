---
title: "Qdrant Cloud MCP"
short_description: "Manage Qdrant Cloud clusters, backups, and billing from your AI assistant with the remote Qdrant Cloud MCP server."
description: "Connect Claude Code, Claude Desktop, Codex, GitHub Copilot, or any MCP client to the Qdrant Cloud MCP server. Manage clusters, serverless spaces, backups, IAM, and billing in plain language, and search the Qdrant docs."
weight: 10
aliases:
  - /documentation/qdrant-mcp-server/
partition: develop
---

# Qdrant Cloud MCP

<aside role="alert">
    OAuth login to the Qdrant Cloud MCP server is temporarily unavailable. In the meantime, <a href="#authentication">connect with a Cloud Management Key</a>, or manage Qdrant Cloud with the <a href="/documentation/cloud-automation/cloud-cli/#qdrant-cloud-cli">qcloud CLI</a>.
</aside>

The Qdrant Cloud MCP server lets your AI assistant manage your Qdrant Cloud account in plain language. It also searches the official Qdrant documentation, so your assistant can answer questions with current docs and code snippets.

It is a remote server: there is nothing to install or run, and you can sign in with OAuth in your browser instead of pasting an API key into a config file.

- **Endpoint:** `https://api.cloud.qdrant.io/mcp`
- **Transport:** HTTP (streamable)
- **Auth:** OAuth or a Cloud Management Key. With OAuth, start with read-only access, and re-authorize with manage access when you want your assistant to make changes.

> This server manages infrastructure only. It cannot read or write collections or points. To store and retrieve data from your assistant, use the [open source Qdrant MCP server](/documentation/qdrant-mcp/oss/). To search the documentation without a Qdrant Cloud account, use the [Qdrant Docs MCP server](/documentation/qdrant-mcp/docs/).

## What You Can Do

| Area | Examples |
| --- | --- |
| Clusters | Create, update, restart, suspend, and delete clusters. Check health, metrics, logs, and alerts. |
| Serverless spaces | Create and manage spaces, and check their quotas and usage. |
| Backups | Take on-demand backups, set schedules, and restore into a new cluster or space. |
| Accounts and access | List members and invites, and manage custom roles and permissions. |
| Hybrid Cloud | Manage environments and generate Kubernetes bootstrap commands. |
| Catalog | Browse cloud providers, regions, packages, and Qdrant releases. |
| Billing | Review invoices, payment methods, credits, and usage. |
| Documentation | Search the Qdrant docs, articles, and blog, and find code snippets. |

## Connect Your Assistant

### Authentication

<aside role="alert">
    OAuth login is temporarily unavailable. Use a Cloud Management Key instead.
</aside>

By default, your client signs in with OAuth: the first time it connects, it opens a login page in your browser.

Alternatively, you can authenticate using a [Cloud Management Key](/documentation/cloud/authentication/) by sending it in an `Authorization` header. The key's permissions decide what your assistant can do.

- **Claude Code and GitHub Copilot CLI:** add `--header "Authorization: apikey <YOUR_CLOUD_MANAGEMENT_KEY>"` to the `mcp add` command.
- **Claude Desktop:** in the **Add custom connector** dialog, add an `Authorization` request header with the value `apikey <YOUR_CLOUD_MANAGEMENT_KEY>`.
- **Codex:** add `--bearer-token-env-var <ENV_VAR>` to the `codex mcp add` command, where `<ENV_VAR>` is an environment variable that holds the key.
- **Other clients:** add the `Authorization` header to the server's configuration.

### Claude Code

```bash
claude mcp add --transport http qdrant-cloud https://api.cloud.qdrant.io/mcp
```

Start `claude`, run `/mcp`, select `qdrant-cloud`, and finish the login in your browser. Always pass `--transport http`, or the login never starts.

### Claude Desktop

1. Open **Settings**, then **Connectors**.
2. Select **Add custom connector**.
3. Enter the name `Qdrant Cloud` and the URL `https://api.cloud.qdrant.io/mcp`.
4. Finish the login in your browser.

### Codex

```bash
codex mcp add qdrant-cloud --url https://api.cloud.qdrant.io/mcp
codex mcp login qdrant-cloud
```

### GitHub Copilot CLI

```bash
copilot mcp add --transport http qdrant-cloud https://api.cloud.qdrant.io/mcp
```

### Other Clients

Any MCP client that supports remote HTTP servers can connect. Add this entry to its configuration. Some clients call the transport `streamable-http` or use `serverUrl` instead of `url`, so check your client's documentation for the exact keys.

```json
{
  "mcpServers": {
    "qdrant-cloud": {
      "type": "http",
      "url": "https://api.cloud.qdrant.io/mcp"
    }
  }
}
```

## Try It

After you connect, ask your assistant something like:

- "List my Qdrant Cloud accounts."
- "Create a free cluster and tell me when it's healthy."
- "Show me the health of my clusters."
- "Set up a daily backup for my production cluster."
- "Create a serverless space and save its URL to a file."
- "How do I enable hybrid search in Qdrant?"

Your assistant asks for confirmation before it changes anything. Read each request before you approve it, because some actions, such as deleting a cluster or enabling JWT RBAC, cannot be undone.

## Good to Know

- **API keys:** The server cannot create database API keys. Create them in the [Qdrant Cloud Console](https://cloud.qdrant.io), on the **API Keys** tab of your cluster.
- **Free clusters:** Free clusters are suspended after one week without use and deleted after four weeks of inactivity. See [Create a Cluster](/documentation/cloud/create-cluster/).
- **Cleanup:** Resources your assistant creates stay until you delete them, in the Console or by asking your assistant.

## Troubleshooting

- **The login page does not open:** Reconnect from your client. In Claude Code, run `/mcp`. In Codex, run `codex mcp login`. In Claude Desktop, select **Reconnect**.
- **Changes are refused:** You have authenticated with read-only access. With OAuth, re-authorize with manage access. With a Cloud Management Key, give the key the required permissions.
- **Tools are missing:** Restart your assistant, because some clients cache the tool list.
- **Results are empty:** Ask your assistant to list your accounts first, then confirm it is using the right one.
