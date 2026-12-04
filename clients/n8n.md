# n8n

Two nodes talk to SonaVid:

- **MCP Client** — calls one SonaVid tool as a normal workflow step. Use it for fixed pipelines.
- **MCP Client Tool** — hands all SonaVid tools to an **AI Agent** node, which decides which to call.

Both need the same three settings:

| Setting            | Value                       |
| ------------------ | --------------------------- |
| Server Transport   | HTTP Streamable             |
| MCP Endpoint URL   | `https://sonavid.com/mcp`   |
| Authentication     | Bearer Auth → a credential holding your `sv_live_…` key |

## Ready-made workflow

[`examples/n8n/sonavid-narrate.json`](../examples/n8n/sonavid-narrate.json) narrates a video end to
end: create project → wait for the download → analyze → voiceover → render → download link. Each
stage polls `get_job`, waits the `nextPollSeconds` the server asks for, and stops with the server's
error code if a job fails.

1. In n8n, **Workflows → Import from File** and pick the JSON.
2. Open any SonaVid node, create a **Bearer Auth** credential with your key, and select the same
   credential in the other SonaVid nodes.
3. Change the URL in **Video URL** and run the workflow.

---

Node parameters taken from n8n's
[MCP Client node source](https://github.com/n8n-io/n8n/blob/master/packages/%40n8n/nodes-langchain/nodes/mcp/McpClient/McpClient.node.ts)
and [docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-langchain.mcpclient/) on
2026-12-04.
