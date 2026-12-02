import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Env } from "./index";
import { instructions } from "./instructions";
import { getUsage } from "./plans";
import { getSkill, getSettings, listSkills, saveSkill } from "./skills";

const skillName = () =>
  z
    .string()
    .describe(
      "Skill name: lowercase letters, digits and single hyphens, e.g. my-voice or my-voice-linkedin-post",
    );
const readAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};
const result = (data: Record<string, unknown>, text = JSON.stringify(data, null, 2)) => ({
  content: [{ type: "text" as const, text }],
  structuredContent: data,
});
export function makeServer(env: Env, userId: string) {
  const server = new McpServer({ name: "bagaj", version: "0.1.0" }, { instructions });
  server.registerTool(
    "list_skills",
    {
      title: "List skills",
      description:
        "Lists the skills saved in the user's Bagaj (name, description, current version) and their settings. Call it before writing anything in the user's name (posts, emails, messages) and when the user gives feedback on a text you wrote with a skill, to find the base voice skill and any matching channel skill.",
      inputSchema: z.object({}).strict(),
      annotations: readAnnotations,
    },
    async () =>
      result({
        skills: (await listSkills(env.DB, userId)).map(({ name, description, version }) => ({
          name,
          description,
          version,
        })),
        settings: await getSettings(env.DB, userId),
        usage: await getUsage(env.DB, userId),
      }),
  );
  server.registerTool(
    "get_skill",
    {
      title: "Read a skill",
      description:
        "Returns the full SKILL.md text of one of the user's skills, by name. Pass `version` to read an earlier version. Read a skill before writing with it.",
      inputSchema: z
        .object({
          name: skillName(),
          version: z
            .number()
            .int()
            .positive()
            .optional()
            .describe("Version number to read; omit for the current version"),
        })
        .strict(),
      annotations: readAnnotations,
    },
    async ({ name, version }) => {
      try {
        const {
          name: skillName,
          description,
          content,
          version: skillVersion,
        } = await getSkill(env.DB, userId, name, version);
        const skill = { name: skillName, description, content, version: skillVersion };
        return result({ skill }, `# ${skill.name} v${skill.version}\n\n${skill.content}`);
      } catch (e) {
        return {
          isError: true,
          content: [
            { type: "text", text: e instanceof Error ? e.message : "Could not read the skill." },
          ],
        };
      }
    },
  );
  server.registerTool(
    "save_skill",
    {
      title: "Save a skill",
      description:
        "Saves a skill as a full SKILL.md text (YAML front matter with name and description, then Markdown). Each save adds a new version; earlier versions stay readable with get_skill. Saving an identical text creates no version. Saves are refused past the plan limits (number of skills, total characters); the error says which and links to the plans. Use it to create `my-voice` from the user's texts and to record lasting preferences from their feedback, following the update mode from get_settings. After saving, show the user the returned diff in a diff code block, with the new version number and the returned url.",
      inputSchema: z
        .object({
          name: skillName(),
          content: z.string().describe("Full SKILL.md text, front matter name must equal `name`"),
          note: z.string().optional().describe("Optional short note on what changed"),
        })
        .strict(),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ name, content, note }) => {
      try {
        const saved = await saveSkill(env.DB, userId, name, content, "mcp", note);
        const url = `${env.APP_ORIGIN}/skills/${encodeURIComponent(name)}`;
        const text = saved.changed
          ? `Saved ${name} v${saved.version}.\n\n\`\`\`diff\n${saved.diff}\`\`\`\n\nShow this diff to the user, with the version number and this link: ${url}`
          : `No change: ${name} stays at v${saved.version}. ${url}`;
        // Some clients (Claude Code) show only structuredContent to the model, so it carries the link and the rule too.
        const {
          name: skillName,
          description,
          content: savedContent,
          version: skillVersion,
        } = saved.skill;
        return result(
          {
            ...saved,
            skill: { name: skillName, description, content: savedContent, version: skillVersion },
            url,
            message: text,
          },
          text,
        );
      } catch (e) {
        return {
          isError: true,
          content: [
            { type: "text", text: e instanceof Error ? e.message : "Could not save the skill." },
          ],
        };
      }
    },
  );
  server.registerTool(
    "get_settings",
    {
      title: "Get skill settings",
      description:
        "Returns the user's skill settings: update mode (save feedback automatically or ask first) and whether short verbatim excerpts of their texts may be stored. Check it before building or updating a skill.",
      inputSchema: z.object({}).strict(),
      annotations: readAnnotations,
    },
    async () => {
      const settings = await getSettings(env.DB, userId);
      return result({
        ...settings,
        meaning:
          "updateMode auto: save lasting changes right away and show the diff. updateMode confirm: show the proposed change and save only after the user agrees. excerpts true: short verbatim excerpts without personal data are allowed. excerpts false: never copy the user's sentences; paraphrase every example.",
      });
    },
  );
  return server;
}
