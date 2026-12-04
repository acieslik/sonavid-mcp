# Devin Desktop and Devin CLI (formerly Windsurf)

Add the server from the command line:

```bash
devin mcp add -s user sonavid https://sonavid.com/mcp
```

then add your key as a header in `~/.config/devin/mcp_config.json`
(`%APPDATA%\devin\mcp_config.json` on Windows):

```json
{
  "mcpServers": {
    "sonavid": {
      "url": "https://sonavid.com/mcp",
      "transport": "http",
      "headers": { "Authorization": "Bearer sv_live_..." }
    }
  }
}
```

For a project shared through git, define the server in `.devin/mcp_config.json` **without** the
header and put the header in `.devin/mcp_config.local.json`, which is gitignored. Either way the key
sits in a file only you can read — never commit it, and give Devin a key with a
[monthly budget](https://sonavid.com/docs/authentication) so a runaway agent can't drain the account.

## Check it works

```bash
devin mcp get sonavid
```

Then ask the agent: *"What's my SonaVid credit balance?"*

---

Checked against the
[Devin CLI MCP configuration docs](https://docs.devin.ai/cli/extensibility/mcp/configuration) on
2026-12-04.
