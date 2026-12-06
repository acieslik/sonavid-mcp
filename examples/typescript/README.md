# TypeScript examples

Uses the official [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk)
client over Streamable HTTP. Node 20.12 or newer.

```bash
cd examples/typescript
npm install
cp ../../.env.example .env   # then paste your sv_live_ key
```

| Command                                | What it does                                              | Cost                   |
| -------------------------------------- | --------------------------------------------------------- | ---------------------- |
| `npm run quickstart`                   | Connects, lists the tools, prints plan and credits         | Free                   |
| `npm run narrate -- <video-url> [lang]` | Download → script → voiceover → render → download link    | ~5 credits/video-min + ~30/speech-min |

```text
$ npm run narrate -- https://sonavid.com/examples/saas-walkthrough-silent.mp4
1/5 Fetching the video
    Project d6d2c579-9057-4090-807b-80658ccea94f
2/5 Writing the script (16 credits)
    11 segments, first: "Welcome to the landing page for the Beta Course, …"
3/5 Speaking it (64 credits)
4/5 Rendering (free)
5/5 Done — 3913 credits left
    https://sonavid.com/api/download/…/render_final.mp4?exp=…&sig=…
```

[`src/client.ts`](src/client.ts) is the part worth copying into your own code:

- `connect()` — bearer-token transport to `https://sonavid.com/mcp` (override with `SONAVID_MCP_URL`).
- `callTool()` — returns `structuredContent`; a tool error becomes a `SonaVidError` whose message is
  the server's `CODE: sentence` (for example `INSUFFICIENT_CREDITS: …`).
- `waitForJob()` — polls `get_job` at the server's `nextPollSeconds`, stops when it is `null`, and
  gives up after 20 minutes.

The video URL must be reachable over HTTPS — a presigned S3 link works. For local files, see
[Uploading large files](https://sonavid.com/docs/quickstart#uploading-large-files).
