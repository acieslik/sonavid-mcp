# Python examples

Uses the official [`mcp`](https://pypi.org/project/mcp/) SDK (v2) over Streamable HTTP.
Python 3.10 or newer; [uv](https://docs.astral.sh/uv/) installs everything on first run.

```bash
cd examples/python
cp ../../.env.example .env   # then paste your sv_live_ key
uv run quickstart.py
```

| Command                                  | What it does                                            | Cost                   |
| ---------------------------------------- | ------------------------------------------------------- | ---------------------- |
| `uv run quickstart.py`                   | Connects, lists the tools, prints plan and credits       | Free                   |
| `uv run narrate.py <video-url> [lang]`   | Download → script → voiceover → render → download link  | ~5 credits/video-min + ~30/speech-min |

Without uv: `pip install "mcp>=2.3"` in a 3.10+ virtualenv, then `python quickstart.py`.

[`sonavid.py`](sonavid.py) holds the reusable parts:

- `connect()` — async context manager yielding an `mcp.Client` with your bearer key. HTTP errors
  such as `INVALID_API_KEY` or `RATE_LIMITED` are raised with the server's own message.
- `call_tool()` — returns `structured_content`; a tool error raises `SonaVidError("CODE: sentence")`.
- `wait_for_job()` — polls `get_job` at the server's `nextPollSeconds`, stops when it is `None`,
  gives up after 20 minutes.
