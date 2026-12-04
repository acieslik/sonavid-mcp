// Narrate a video end to end: download → analyze → voiceover → render → link.
//   npm run narrate -- <https video url> [language]
import { callTool, connect, run, waitForJob, type Job } from "./client.js";

const [videoUrl, language = "en-US"] = process.argv.slice(2);

function progress(job: Job): void {
  process.stdout.write(`\r  ${job.status} ${job.progress}%${job.step ? ` — ${job.step}` : ""}   `);
}

run(async () => {
  if (!videoUrl?.startsWith("https://")) {
    throw new Error("Usage: npm run narrate -- <https video url> [language]");
  }
  const client = await connect();

  console.log("1/5 Fetching the video");
  const created = await callTool(client, "create_project", {
    title: `Narrated ${new Date().toISOString().slice(0, 16)}`,
    sourceUrl: videoUrl,
  });
  const projectId: string = created.project.id;
  await waitForJob(client, created.job.id, undefined, progress);

  const analyzeCost = await callTool(client, "estimate_cost", { projectId, operation: "analyze" });
  console.log(`\n2/5 Writing the script (${analyzeCost.credits} credits)`);
  const analyze = await callTool(client, "analyze_video", { projectId, language });
  await waitForJob(client, analyze.job.id, undefined, progress);

  const { segments } = await callTool(client, "get_script", { projectId });
  console.log(`\n    ${segments.length} segments, first: "${segments[0]?.text ?? ""}"`);

  const audioCost = await callTool(client, "estimate_cost", { projectId, operation: "audio" });
  console.log(`3/5 Speaking it (${audioCost.credits} credits)`);
  const audio = await callTool(client, "generate_voiceover", { projectId });
  await waitForJob(client, audio.job.id, undefined, progress);

  console.log("\n4/5 Rendering (free)");
  const render = await callTool(client, "render_video", { projectId });
  await waitForJob(client, render.job.id, undefined, progress);

  const link = await callTool(client, "get_download_url", { projectId });
  console.log(`\n5/5 Done — ${link.usage.totalCreditsRemaining} credits left`);
  console.log(`    Project ${projectId}`);
  console.log(`    ${link.url}  (expires ${link.expiresAt})`);
  await client.close();
});
