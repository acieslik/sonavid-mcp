import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export const MCP_URL = process.env.SONAVID_MCP_URL ?? "https://sonavid.com/mcp";

export interface Job {
  id: string;
  type: string;
  status: "queued" | "running" | "succeeded" | "failed" | "cancelled";
  progress: number;
  step?: string | null;
  nextPollSeconds: number | null;
  error?: { code?: string; message?: string } | null;
}

export interface Usage {
  cost: number;
  totalCreditsRemaining: number;
}

/** Thrown for a tool error: `message` is the server's "<CODE>: <sentence>". */
export class SonaVidError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

export async function connect(): Promise<Client> {
  try {
    process.loadEnvFile(".env");
  } catch {
    // No .env file — the key may already be in the environment.
  }
  const key = process.env.SONAVID_API_KEY;
  if (!key) {
    console.error("Set SONAVID_API_KEY (an sv_live_ key from https://sonavid.com/app/profile).");
    process.exit(1);
  }

  const client = new Client({ name: "sonavid-example", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
    requestInit: { headers: { Authorization: `Bearer ${key}` } },
    fetch: fetchWithServerErrors,
  });
  await client.connect(transport);
  return client;
}

// The SDK reports HTTP errors with the raw body; the body's code says what is actually wrong.
async function fetchWithServerErrors(url: string | URL, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (response.status >= 400) {
    const body = (await response.clone().json().catch(() => null)) as {
      code?: unknown;
      error?: unknown;
    } | null;
    if (typeof body?.code === "string") {
      throw new SonaVidError(`${body.code}: ${String(body.error ?? "request refused")}`, body.code);
    }
  }
  return response;
}

/** Call a tool and return its structuredContent; tool errors become SonaVidError. */
export async function callTool<T = any>(
  client: Client,
  name: string,
  args: Record<string, unknown> = {},
): Promise<T & { usage: Usage }> {
  const result = await client.callTool({ name, arguments: args });
  if (result.isError) {
    const text = (result.content as { type: string; text?: string }[])[0]?.text ?? "UNKNOWN";
    throw new SonaVidError(text, text.split(":")[0]);
  }
  return result.structuredContent as T & { usage: Usage };
}

/** Poll get_job at the pace the server asks for, until the job finishes. */
export async function waitForJob(
  client: Client,
  jobId: string,
  timeoutMs = 20 * 60_000,
  onProgress?: (job: Job) => void,
): Promise<Job> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const { job } = await callTool<{ job: Job }>(client, "get_job", { jobId });
    onProgress?.(job);
    if (job.nextPollSeconds == null) {
      if (job.status === "succeeded") return job;
      throw new SonaVidError(
        `${job.error?.code ?? "JOB_" + job.status.toUpperCase()}: job ${job.id} ${job.status}`,
        job.error?.code ?? job.status,
      );
    }
    if (Date.now() + job.nextPollSeconds * 1000 > deadline) {
      throw new SonaVidError(`TIMEOUT: job ${job.id} still ${job.status}`, "TIMEOUT");
    }
    await new Promise((r) => setTimeout(r, job.nextPollSeconds! * 1000));
  }
}

/** Run an example's main(), printing tool errors as one line instead of a stack trace. */
export function run(main: () => Promise<void>): void {
  main().then(
    () => process.exit(0),
    (err: unknown) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    },
  );
}
