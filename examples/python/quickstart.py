"""Connect, list the tools and show the account — free, spends no credits.

    uv run quickstart.py
"""

from sonavid import MCP_URL, call_tool, connect, run


async def main() -> None:
    async with connect() as client:
        info = client.server_info
        print(f"Connected to {info.name} {info.version} at {MCP_URL}")

        tools = (await client.list_tools()).tools
        print(f"\n{len(tools)} tools:")
        for tool in tools:
            print(f"  {tool.name:<20} {tool.title or ''}")

        result = await call_tool(client, "get_account")
        account, usage = result["account"], result["usage"]
        print(
            f"\nPlan {account['plan']} — {usage['totalCreditsRemaining']} credits left, "
            f"{account['queue']['running']} job(s) running, {account['queue']['queued']} queued."
        )


if __name__ == "__main__":
    run(main)
