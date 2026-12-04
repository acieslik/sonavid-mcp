# Codex (CLI, IDE extension and ChatGPT desktop app)

Codex shares one MCP configuration across its CLI, IDE extension and the ChatGPT desktop app.
Add this to `~/.codex/config.toml` (or a trusted project's `.codex/config.toml`):

```toml
[mcp_servers.sonavid]
url = "https://sonavid.com/mcp"
bearer_token_env_var = "SONAVID_API_KEY"
tool_timeout_sec = 120
```

```bash
export SONAVID_API_KEY=sv_live_...
```

`bearer_token_env_var` names the variable — the key itself never goes into the file.

## Check it works

Run `codex mcp list`, or `/mcp` in the Codex TUI, then ask:

> What's my SonaVid credit balance?

---

Checked against the [Codex MCP docs](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) on
2026-12-04.
