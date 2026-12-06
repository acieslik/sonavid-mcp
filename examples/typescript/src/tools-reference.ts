// Regenerates docs/tools.md from the live server's tools/list and resources/list.
//   npm run tools-reference
import { writeFileSync } from "node:fs";
import { connect, run } from "./client.js";

const GROUPS: [string, string, string[]][] = [
  ["Catalogues", "Free and instant.", ["list_voices", "list_languages", "list_music_themes", "get_account"]],
  ["Projects", "", ["create_project", "list_projects", "get_project", "delete_project"]],
  [
    "Script and configuration",
    "Free — edit before you pay for the voiceover.",
    ["get_script", "update_script", "configure_audio", "estimate_cost"],
  ],
  [
    "Pipeline",
    "Asynchronous: each returns a job to poll with `get_job`.",
    ["analyze_video", "localize_project", "generate_voiceover", "render_video"],
  ],
  ["Jobs and output", "", ["get_job", "cancel_job", "get_download_url"]],
];

interface Schema {
  type?: string | string[];
  enum?: unknown[];
  anyOf?: Schema[];
  items?: Schema;
  description?: string;
  minimum?: number;
  maximum?: number;
  properties?: Record<string, Schema>;
  required?: string[];
}

function typeOf(s: Schema): string {
  if (s.enum) return s.enum.map((v) => `\`${JSON.stringify(v)}\``).join(" | ");
  if (s.anyOf) return [...new Set(s.anyOf.map(typeOf))].join(" | ");
  const t = Array.isArray(s.type) ? s.type.join(" | ") : (s.type ?? "any");
  if (t === "array" && s.items) return s.items.properties ? "object[]" : `${typeOf(s.items)}[]`;
  const max = s.maximum !== undefined && s.maximum < Number.MAX_SAFE_INTEGER ? s.maximum : undefined;
  const range =
    s.minimum !== undefined && max !== undefined
      ? ` (${s.minimum}–${max})`
      : s.minimum !== undefined
        ? ` (≥ ${s.minimum})`
        : "";
  return t + range;
}

const cell = (text = "") => text.replace(/\|/g, "\\|").replace(/\n+/g, " ");

run(async () => {
  const client = await connect();
  const { tools } = await client.listTools();
  const { resources } = await client.listResources();
  const byName = new Map(tools.map((t) => [t.name, t]));

  const grouped = new Set(GROUPS.flatMap(([, , names]) => names));
  const missing = tools.filter((t) => !grouped.has(t.name)).map((t) => t.name);
  const gone = [...grouped].filter((n) => !byName.has(n));
  if (missing.length || gone.length) {
    throw new Error(`Tool list changed — new: [${missing}] removed: [${gone}]. Update GROUPS.`);
  }

  const out: string[] = [
    "# Tools reference",
    "",
    `All ${tools.length} tools and ${resources.length} resources of \`https://sonavid.com/mcp\`, generated`,
    "from the live server's `tools/list` by",
    "[`examples/typescript/src/tools-reference.ts`](../examples/typescript/src/tools-reference.ts).",
    "Prose guide: [sonavid.com/docs/mcp](https://sonavid.com/docs/mcp).",
    "",
  ];
  for (const [group, , names] of GROUPS) {
    out.push(`- **${group}** — ${names.map((n) => `[\`${n}\`](#${n})`).join(", ")}`);
  }

  for (const [group, note, names] of GROUPS) {
    out.push("", `## ${group}`, "");
    if (note) out.push(note, "");
    for (const name of names) {
      const tool = byName.get(name)!;
      const a = tool.annotations ?? {};
      const badges = [
        a.readOnlyHint && "read-only",
        a.destructiveHint && "**destructive**",
        a.idempotentHint && "idempotent",
      ].filter(Boolean);
      out.push(`### ${name}`, "");
      out.push(`**${tool.title ?? name}**${badges.length ? ` · ${badges.join(" · ")}` : ""}`, "");
      out.push(tool.description ?? "", "");
      const schema = tool.inputSchema as Schema;
      const props = Object.entries(schema.properties ?? {});
      if (props.length === 0) {
        out.push("_No parameters._", "");
        continue;
      }
      out.push("| Parameter | Type | Required | Description |", "| --- | --- | --- | --- |");
      for (const [prop, s] of props) {
        const required = schema.required?.includes(prop) ? "yes" : "";
        out.push(`| \`${prop}\` | ${cell(typeOf(s))} | ${required} | ${cell(s.description)} |`);
        for (const [sub, ss] of Object.entries(s.items?.properties ?? {})) {
          const subRequired = s.items?.required?.includes(sub) ? "yes" : "";
          out.push(
            `| \`${prop}[].${sub}\` | ${cell(typeOf(ss))} | ${subRequired} | ${cell(ss.description)} |`,
          );
        }
      }
      out.push("");
    }
  }

  out.push("## Resources", "", "| URI | Name | Description |", "| --- | --- | --- |");
  for (const r of resources) {
    out.push(`| \`${r.uri}\` | ${cell(r.name)} | ${cell(r.description)} |`);
  }

  writeFileSync(
    new URL("../../../docs/tools.md", import.meta.url),
    out.join("\n").replace(/\n{3,}/g, "\n\n") + "\n",
  );
  console.log(`docs/tools.md: ${tools.length} tools, ${resources.length} resources`);
  await client.close();
});
