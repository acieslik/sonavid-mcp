# Claude Code

One command, available in every project:

```bash
claude mcp add --transport http --scope user sonavid https://sonavid.com/mcp \
  --header "Authorization: Bearer $SONAVID_API_KEY"
```

Leave out `--scope user` to add it to the current project only. Run `claude mcp get sonavid` to see
the connection status, or `/mcp` inside a session.

**Sharing with a team** — commit a `.mcp.json` at the project root. Claude Code expands
environment variables in it, so each person's key stays in their own shell:

```json
{
  "mcpServers": {
    "sonavid": {
      "type": "http",
      "url": "https://sonavid.com/mcp",
      "headers": { "Authorization": "Bearer ${SONAVID_API_KEY}" }
    }
  }
}
```

The `"type": "http"` line is required — without it Claude Code reads the entry as a local command.

## Check it works

> What's my SonaVid credit balance?

Rendering takes minutes, not seconds: Claude polls `get_job` at the pace the server asks for, so a
full narration runs as a few dozen short tool calls rather than one long one.

---

Checked against the [Claude Code MCP docs](https://code.claude.com/docs/en/mcp) on 2026-12-04.
