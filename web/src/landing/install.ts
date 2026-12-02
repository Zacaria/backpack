export type InstallTool = {
  id: string;
  name: string;
  logo: string;
  sentence: string;
  copy: string;
  steps?: string[];
  after?: string;
};
export const installTools: InstallTool[] = [
  {
    id: "claude",
    name: "Claude",
    logo: "claude",
    sentence: "Add Bagaj as a custom connector, then sign in.",
    copy: "Name: Bagaj\nURL: https://bagaj.io/mcp",
    steps: [
      "claude.ai → Customize → Connectors → + Add → Add custom connector.",
      "Paste the name and URL, click Continue, then Add.",
      "Click Connect, sign in to Bagaj and approve.",
      "In a new chat, open + → Connectors and check Bagaj is on.",
    ],
  },
  {
    id: "claude-code",
    name: "Claude Code",
    logo: "claude",
    sentence: "One command adds Bagaj. Then sign in from `/mcp`.",
    copy: "claude mcp add --transport http bagaj https://bagaj.io/mcp",
    after: "Open Claude Code, run `/mcp`, choose bagaj and sign in.",
  },
  {
    id: "codex",
    name: "Codex",
    logo: "codex",
    sentence: "One command adds Bagaj and opens the sign-in.",
    copy: "codex mcp add bagaj --url https://bagaj.io/mcp",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    logo: "openai",
    sentence:
      "Add Bagaj as a plugin in ChatGPT on the web. Business, Enterprise and Edu workspaces can save skills; other plans can read them.",
    copy: "Name: Bagaj\nMCP server URL: https://bagaj.io/mcp\nAuthentication: OAuth",
    steps: [
      "chatgpt.com → Plugins → + → Add custom MCP server.",
      "Paste the name and URL, choose OAuth, tick I understand and want to continue.",
      "Click Create as a plugin, sign in to Bagaj and approve.",
      "Where your plan cannot write, edit your skills on bagaj.io. ChatGPT reads the updated version next time.",
    ],
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    logo: "gemini",
    sentence: "One command adds Bagaj to Gemini CLI.",
    copy: "gemini mcp add --scope user --transport http bagaj https://bagaj.io/mcp",
    after: "Start `gemini`, run `/mcp auth bagaj` and sign in.",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    logo: "copilot",
    sentence: "One command adds Bagaj to Copilot CLI.",
    copy: "copilot mcp add --transport http bagaj https://bagaj.io/mcp",
    after: "Start `copilot`, run `/mcp auth bagaj` and sign in.",
  },
];
const line = (text: string) => text.replaceAll("`", "");
export const setupPrompt = [
  "Set up Bagaj for me. Bagaj is a remote MCP server (https://bagaj.io/mcp, OAuth sign-in) that keeps my writing-voice skills.",
  "",
  "If you can run commands on my computer, add it yourself with the command for your tool, then help me sign in:",
  ...installTools
    .filter((t) => !t.steps)
    .map((t) => `- ${t.name}: ${t.copy}${t.after ? ` (then: ${line(t.after)})` : ""}`),
  "",
  "If you can't, guide me one step at a time and wait for me after each step:",
  ...installTools
    .filter((t) => t.steps)
    .map((t) => `- ${t.name}: ${t.copy.replaceAll("\n", ", ")}. ${t.steps!.join(" ")}`),
  "",
  "Once Bagaj is connected, ask me for 3 texts I wrote and build my voice skill in Bagaj.",
].join("\n");
