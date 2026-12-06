# Prompts to try

Once SonaVid is connected to your assistant ([setup per client](../clients/)), these work as
written. The assistant picks the tools; you only describe the outcome.

## Narrate one video

> Narrate https://sonavid.com/examples/saas-walkthrough-silent.mp4 in English. Tell me what it will
> cost before you spend anything, then give me the download link.

Uses `create_project` → `estimate_cost` → `analyze_video` → `generate_voiceover` → `render_video` →
`get_download_url`, polling `get_job` in between.

## Fix one line, cheaply

> In my latest SonaVid project, rewrite the second sentence of the script to mention the free trial,
> then regenerate the voiceover and render again.

Only the changed line is spoken again; unchanged lines come from the cache for free.

## Localise into five languages

> Narrate https://example.com/product-demo.mp4 in English. Then localise it into German, French,
> Spanish, Italian and Japanese and voice every version. Show me the total cost first, and let me
> read the translated scripts before you spend credits on the voiceovers.

Uses `localize_project`: one copy per language with the same timings, the script translated to fit
each segment and the language's default voice. Analysis is paid once; each language costs 2 credits
per video minute plus its voiceover.

## Set the mood

> List the voices for en-GB, pick a calm male one, set the narration style to "warm and unhurried",
> add the most cinematic music theme at 20 % with ducking, then render.

## Check on everything

> What's my SonaVid credit balance, and which of my projects are still unrendered?

---

If your video is on your own disk, upload it in the [SonaVid app](https://sonavid.com/app) first
and then ask the assistant to take over from `list_projects` — the MCP server is remote and cannot
read local files. A presigned S3 or any other public https link also works directly.
