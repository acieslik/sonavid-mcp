"""Narrate a video end to end: download → analyze → voiceover → render → link.

    uv run narrate.py <https video url> [language]
"""

import sys
from datetime import datetime, timezone

from sonavid import call_tool, connect, run, wait_for_job


async def main() -> None:
    if len(sys.argv) < 2 or not sys.argv[1].startswith("https://"):
        sys.exit("Usage: uv run narrate.py <https video url> [language]")
    video_url = sys.argv[1]
    language = sys.argv[2] if len(sys.argv) > 2 else "en-US"

    async with connect() as client:
        print("1/5 Fetching the video")
        title = f"Narrated {datetime.now(timezone.utc):%Y-%m-%d %H:%M}"
        created = await call_tool(client, "create_project", {"title": title, "sourceUrl": video_url})
        project_id = created["project"]["id"]
        print(f"    Project {project_id}")
        await wait_for_job(client, created["job"]["id"])

        cost = await call_tool(client, "estimate_cost", {"projectId": project_id, "operation": "analyze"})
        print(f"2/5 Writing the script ({cost['credits']} credits)")
        job = await call_tool(client, "analyze_video", {"projectId": project_id, "language": language})
        await wait_for_job(client, job["job"]["id"])

        segments = (await call_tool(client, "get_script", {"projectId": project_id}))["segments"]
        first = segments[0]["text"] if segments else ""
        print(f'    {len(segments)} segments, first: "{first}"')

        cost = await call_tool(client, "estimate_cost", {"projectId": project_id, "operation": "audio"})
        print(f"3/5 Speaking it ({cost['credits']} credits)")
        job = await call_tool(client, "generate_voiceover", {"projectId": project_id})
        await wait_for_job(client, job["job"]["id"])

        print("4/5 Rendering (free)")
        job = await call_tool(client, "render_video", {"projectId": project_id})
        await wait_for_job(client, job["job"]["id"])

        link = await call_tool(client, "get_download_url", {"projectId": project_id})
        print(f"5/5 Done — {link['usage']['totalCreditsRemaining']} credits left")
        print(f"    {link['url']}  (expires {link['expiresAt']})")


if __name__ == "__main__":
    run(main)
