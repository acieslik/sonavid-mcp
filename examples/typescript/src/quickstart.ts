// Connect, list the tools and show the account — free, spends no credits.
import { callTool, connect, MCP_URL, run } from "./client.js";

run(async () => {
  const client = await connect();
  const server = client.getServerVersion();
  console.log(`Connected to ${server?.name} ${server?.version} at ${MCP_URL}`);

  const { tools } = await client.listTools();
  console.log(`\n${tools.length} tools:`);
  for (const tool of tools) console.log(`  ${tool.name.padEnd(20)} ${tool.title ?? ""}`);

  const { account, usage } = await callTool(client, "get_account");
  console.log(
    `\nPlan ${account.plan} — ${usage.totalCreditsRemaining} credits left, ` +
      `${account.queue.running} job(s) running, ${account.queue.queued} queued.`,
  );
  await client.close();
});
