# Cursor (Grok Build)

Add SonaVid to `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (one project) — both the
Agents Window and the Terminal UI read these files. The key is read from your environment:

```json
{
  "mcpServers": {
    "sonavid": {
      "url": "https://sonavid.com/mcp",
      "headers": { "Authorization": "Bearer ${env:SONAVID_API_KEY}" }
    }
  }
}
```

```bash
export SONAVID_API_KEY=sv_live_...   # in the shell profile Cursor starts from
```

Remote servers don't read `envFile`, so the variable has to be in the environment itself.
Hosted Cloud Agents don't read `~/.cursor/mcp.json` — add the server for them in the dashboard.

## Check it works

Open **Customize → MCP**: `sonavid` should list its tools. Then ask the agent:

> What's my SonaVid credit balance?

---

Format checked against the [MCP docs](https://docs.grok.com/build/agents-window/mcp) that
`cursor.com/docs/context/mcp` redirects to, on 2026-12-04.
