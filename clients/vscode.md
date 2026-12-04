# VS Code (GitHub Copilot)

Put the key in your environment, then add SonaVid to the Copilot MCP configuration.

```bash
export SONAVID_API_KEY=sv_live_...   # e.g. in ~/.bashrc or ~/.zshrc
```

**For you, in every workspace** — `~/.copilot/mcp-config.json`
(or `$COPILOT_HOME/mcp-config.json`):

```json
{
  "mcpServers": {
    "sonavid": {
      "type": "http",
      "url": "https://sonavid.com/mcp",
      "headers": { "Authorization": "Bearer ${SONAVID_API_KEY}" },
      "tools": ["*"]
    }
  }
}
```

**For a team, in one repository** — the same block in `.mcp.json` at the workspace root. It is
safe to commit: each person's key comes from their own environment.

Prefer clicking? Run **MCP: Add Server** from the Command Palette, choose **HTTP**, enter
`https://sonavid.com/mcp` and the server id `sonavid`, then add the `headers` entry above under
**Other Properties**.

## Check it works

Open Copilot Chat in agent mode and ask:

> What's my SonaVid credit balance?

Expand the tool call: it should be `get_account` from `sonavid`.

<details>
<summary>Older VS Code setups (<code>.vscode/mcp.json</code>)</summary>

The editor-managed format still works until the Local harness is removed in February 2027. It can
prompt for the key once and keep it in VS Code's secret storage:

```json
{
  "inputs": [
    {
      "id": "sonavid-api-key",
      "type": "promptString",
      "description": "SonaVid API key (sv_live_…)",
      "password": true
    }
  ],
  "servers": {
    "sonavid": {
      "type": "http",
      "url": "https://sonavid.com/mcp",
      "headers": { "Authorization": "Bearer ${input:sonavid-api-key}" }
    }
  }
}
```

</details>

---

Format checked against the
[VS Code MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
on 2026-12-04.
