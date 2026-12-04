"""Shared helpers: connect with a bearer key, call tools, wait for jobs."""

from __future__ import annotations

import asyncio
import os
import sys
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, AsyncIterator

from mcp import Client
from mcp.client.streamable_http import create_mcp_http_client, streamable_http_client

MCP_URL = os.environ.get("SONAVID_MCP_URL", "https://sonavid.com/mcp")


class SonaVidError(Exception):
    """A tool error. str(err) is the server's "<CODE>: <sentence>"."""

    @property
    def code(self) -> str:
        return str(self).split(":", 1)[0]


def _api_key() -> str:
    env = Path(".env")
    if env.exists():
        for line in env.read_text().splitlines():
            name, _, value = line.removeprefix("export ").partition("=")
            if name.strip() and not name.startswith("#"):
                os.environ.setdefault(name.strip(), value.strip().strip("\"'"))
    key = os.environ.get("SONAVID_API_KEY")
    if not key:
        sys.exit("Set SONAVID_API_KEY (an sv_live_ key from https://sonavid.com/app/profile).")
    return key


@asynccontextmanager
async def connect() -> AsyncIterator[Client]:
    http = create_mcp_http_client(headers={"Authorization": f"Bearer {_api_key()}"})
    http.event_hooks["response"].append(_raise_server_error)
    async with http, Client(streamable_http_client(MCP_URL, http_client=http)) as client:
        yield client


async def _raise_server_error(response: Any) -> None:
    # The SDK reports any HTTP error as a generic one; the body's code says what is actually wrong.
    if response.status_code >= 400:
        await response.aread()
        try:
            body = response.json()
        except ValueError:
            return
        if isinstance(body, dict) and isinstance(body.get("code"), str):
            raise SonaVidError(f"{body['code']}: {body.get('error', 'request refused')}")


async def call_tool(client: Client, name: str, args: dict[str, Any] | None = None) -> dict[str, Any]:
    """Call a tool and return its structured_content; tool errors raise SonaVidError."""
    result = await client.call_tool(name, args or {})
    if result.is_error:
        raise SonaVidError(result.content[0].text)
    return result.structured_content


async def wait_for_job(client: Client, job_id: str, timeout_s: float = 20 * 60) -> dict[str, Any]:
    """Poll get_job at the server's nextPollSeconds until the job finishes."""
    deadline = time.monotonic() + timeout_s
    while True:
        job = (await call_tool(client, "get_job", {"jobId": job_id}))["job"]
        step = f" — {job['step']}" if job.get("step") else ""
        print(f"\r  {job['status']} {job['progress']}%{step}   ", end="", flush=True)
        wait = job["nextPollSeconds"]
        if wait is None:
            print()
            if job["status"] == "succeeded":
                return job
            code = (job.get("error") or {}).get("code") or f"JOB_{job['status'].upper()}"
            raise SonaVidError(f"{code}: job {job_id} {job['status']}")
        if time.monotonic() + wait > deadline:
            raise SonaVidError(f"TIMEOUT: job {job_id} still {job['status']}")
        await asyncio.sleep(wait)


def run(main: Any) -> None:
    """Run an example, printing errors as one line instead of a traceback."""
    try:
        asyncio.run(main())
    except Exception as err:  # noqa: BLE001 — examples report, they don't recover
        while getattr(err, "exceptions", None):  # unwrap the transport's task groups
            err = err.exceptions[0]
        sys.exit(str(err) or type(err).__name__)
