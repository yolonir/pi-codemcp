import { expect, test } from "bun:test";
import type { ExtensionCommandContext, Theme } from "@earendil-works/pi-coding-agent";
import { type Component, visibleWidth } from "@earendil-works/pi-tui";
import {
  type ChainModalState,
  type ProfileAction,
  type ServerManagerResult,
  type ServerModalState,
  serverStatesFromStatus,
  showServerManagerModal,
  statsStateFromSnapshot,
} from "../../src/modal.js";
import {
  activateProfile,
  DEFAULT_CODEMCP_SETTINGS,
  deleteProfile,
  saveProfile,
} from "../../src/settings.js";

type ModalFactory = (
  tui: { requestRender(): void; terminal: { rows: number } },
  theme: Theme,
  keybindings: { matches(data: string, id: string): boolean },
  done: (result?: ServerManagerResult) => void,
) => Component;

const colors: Array<{ layer: string; color: string; text: string }> = [];
const theme = {
  fg: (color: string, text: string) => {
    colors.push({ layer: "fg", color, text });
    return text;
  },
  bg: (color: string, text: string) => {
    colors.push({ layer: "bg", color, text });
    return text;
  },
  bold: (text: string) => text,
} as unknown as Theme;

function renderWithRows(
  component: Component | undefined,
  width: number,
  rows: number,
): readonly string[] {
  const descriptor = Object.getOwnPropertyDescriptor(process.stdout, "rows");
  Object.defineProperty(process.stdout, "rows", { value: rows, configurable: true });
  try {
    return component?.render(width) ?? [];
  } finally {
    if (descriptor) Object.defineProperty(process.stdout, "rows", descriptor);
    else Reflect.deleteProperty(process.stdout, "rows");
  }
}

test("profiles stay in the server tab and the frame stays fixed across tabs and edits", async () => {
  let component: Component | undefined;
  let closed = 0;
  let factories = 0;
  const terminal = { rows: 60 };
  const actions: ProfileAction[] = [];
  let settings = saveProfile({ ...DEFAULT_CODEMCP_SETTINGS }, "existing", [
    { name: "alpha", enabled: true },
  ]);
  settings = activateProfile(settings, null);
  const server: ServerModalState = {
    name: "alpha",
    transport: "stdio",
    enabled: true,
    connected: false,
    discovered: false,
    toolCount: 0,
    totalToolCount: 0,
    tools: [],
  };
  const ctx = {
    mode: "tui",
    ui: {
      async custom(factory: ModalFactory) {
        factories += 1;
        component = factory(
          { requestRender() {}, terminal },
          theme,
          { matches: () => false },
          () => {
            closed += 1;
          },
        );
      },
    },
  } as unknown as ExtensionCommandContext;
  await showServerManagerModal(ctx, {
    servers: [server],
    chains: [],
    settings,
    stats: statsStateFromSnapshot({}),
    async onChangeProfile(action) {
      actions.push(action);
      settings =
        action.action === "activate"
          ? activateProfile(settings, action.name)
          : action.action === "delete"
            ? deleteProfile(settings, action.name)
            : saveProfile(settings, action.name, [server]);
      return { settings, servers: [{ ...server, enabled: true }] };
    },
    async onSearchRegistry() {
      return [];
    },
    async onAddServer() {
      return { name: server.name, servers: [server] };
    },
    async onSetServerEnabled() {
      return server;
    },
    async onDiscover() {
      return server;
    },
    async onSetToolEnabled() {
      return server;
    },
    async onSetSetting() {
      throw new Error("setting failed");
    },
    async onSetChainEnabled() {
      return [];
    },
    async onRevalidateChain() {
      return [];
    },
    async onDeleteChain() {
      return [];
    },
  });
  if (!component?.handleInput) throw new Error("Missing manager component");
  const manager = component;
  const input = (data: string) => manager.handleInput?.(data);
  for (const [width, rows] of [
    [72, 24],
    [100, 60],
    [80, 32],
  ] as const) {
    terminal.rows = rows;
    const baseline = manager.render(width);
    const checkFrame = () => {
      const lines = manager.render(width);
      expect(lines).toHaveLength(baseline.length);
      expect(lines[0]).toBe(baseline[0]);
      expect(lines.at(-1)).toBe(baseline.at(-1));
      expect(lines.every((line) => visibleWidth(line) === width)).toBe(true);
      return lines.join("\n");
    };
    expect(baseline.length).toBeLessThanOrEqual(Math.floor(rows * 0.85));
    // Changing stdout metadata must not change the TUI terminal's dimensions.
    expect(renderWithRows(manager, width, rows + 20)).toHaveLength(baseline.length);
    input("P");
    colors.length = 0;
    const picker = checkFrame();
    expect(
      colors.some(
        (entry) =>
          entry.layer === "bg" &&
          entry.color === "selectedBg" &&
          entry.text.includes("Base configuration"),
      ),
    ).toBe(true);
    expect(
      colors.some(
        (entry) => entry.color === "success" && entry.text.includes("✓ Base configuration"),
      ),
    ).toBe(true);
    expect(picker).toContain("existing");
    expect(picker).toContain("+ Create profile");
    expect(picker).toContain("✓ Base configuration");
    expect(picker).not.toContain("·");
    expect(picker).not.toContain("CHOOSE A PROFILE");
    input("\u001b");
    for (let tab = 0; tab < 3; tab += 1) {
      input("\t");
      checkFrame();
    }
    input("R");
    for (let setting = 0; setting < 8; setting += 1) input("\u001b[A");
    for (let setting = 0; setting < 8; setting += 1) {
      input("\u001b[C");
      checkFrame();
      await Bun.sleep(0);
      const failed = checkFrame();
      if (rows > 24) expect(failed).toContain("Error: setting failed");
      input("\u001b[B");
      checkFrame();
    }
    input("\t");
    expect(checkFrame()).toContain("[Servers]");
    input("N");
    const creation = checkFrame();
    expect(creation).toContain("profile name");
    expect(creation).toContain("1 server included");
    expect(creation).not.toContain("·");
    input("\r");
    expect(checkFrame()).toContain("Enter a profile name.");
    input("\u001b");
  }
  terminal.rows = 60;
  input("P");
  input("\u001b[B");
  input("\r");
  expect(manager.render(100).join("\n")).toContain("Applying profile");
  await Bun.sleep(0);
  expect(manager.render(100).join("\n")).toContain("Profile: existing");
  expect(manager.render(100).join("\n")).toContain("alpha");
  input("N");
  input("existing");
  input("\r");
  await Bun.sleep(0);
  expect(manager.render(100).join("\n")).toContain("already exists");
  input("\u001b");
  input("P");
  input("\u001b[B");
  const creating = manager.render(100).join("\n");
  expect(creating).toContain("+ Create profile");
  expect(creating).not.toContain("[X] Delete");
  input("X");
  expect(manager.render(100).join("\n")).not.toContain("Delete profile");
  input("\r");
  expect(manager.render(100).join("\n")).toContain("New profile name");
  input("work R");
  input("\r");
  await Bun.sleep(0);
  expect(manager.render(100).join("\n")).toContain("Profile: work R");
  input("X");
  expect(manager.render(100).join("\n")).toContain("base configuration will be restored");
  input("n");
  expect(actions.at(-1)?.action).toBe("save");
  input("X");
  input("y");
  await Bun.sleep(0);
  expect(manager.render(100).join("\n")).toContain("Profile: Base configuration");
  expect(settings.profiles).not.toHaveProperty("work R");
  expect(actions).toEqual([
    { action: "activate", name: "existing" },
    { action: "save", name: "existing" },
    { action: "save", name: "work R" },
    { action: "delete", name: "work R" },
  ]);
  expect(factories).toBe(1);
  expect(closed).toBe(0);
});

test("server status parser preserves server and tool policy state", () => {
  expect(
    serverStatesFromStatus({
      upstreams: [
        {
          name: "grafana",
          transport: "http",
          auth: "oauth",
          enabled: true,
          connected: true,
          discovered: true,
          tool_count: 1,
          total_tool_count: 2,
          tools: [
            { name: "query", enabled: true, description: "Run a query" },
            { name: "admin", enabled: false },
          ],
        },
        {
          name: "disabled",
          transport: "stdio",
          enabled: false,
          connected: false,
          discovered: false,
          tool_count: 0,
        },
      ],
    }),
  ).toEqual([
    {
      name: "grafana",
      transport: "http",
      auth: "oauth",
      enabled: true,
      connected: true,
      discovered: true,
      toolCount: 1,
      totalToolCount: 2,
      tools: [
        { name: "query", enabled: true, description: "Run a query" },
        { name: "admin", enabled: false },
      ],
    },
    {
      name: "disabled",
      transport: "stdio",
      enabled: false,
      connected: false,
      discovered: false,
      toolCount: 0,
      totalToolCount: 0,
      tools: [],
    },
  ]);
});

test("stats parser converts bounded rollups for the modal", () => {
  expect(
    statsStateFromSnapshot({
      updated_at: 100,
      lifetime: {
        count: 5,
        success: 4,
        failure: 1,
        input_bytes: 100,
        output_bytes: 200,
        calls: 8,
        chain_calls: 2,
        duration_ms: {
          count: 5,
          average: 12.5,
          max: 30,
          buckets: [
            { le: 10, count: 3 },
            { le: 50, count: 2 },
          ],
        },
        output_size_bytes: {
          count: 5,
          buckets: [
            { le: 64, count: 3 },
            { le: 256, count: 2 },
          ],
        },
      },
      recent: [{ count: 2, success: 2, failure: 0 }],
      operations: {
        execute: { count: 5, success: 4, failure: 1, duration_ms: { average: 12.5, max: 30 } },
      },
      phases: {
        typecheck: {
          count: 5,
          average: 4,
          max: 9,
          buckets: [
            { le: 5, count: 4 },
            { le: 10, count: 1 },
          ],
        },
      },
      outcomes: { success: 4, upstream_failure: 1 },
      failures: { runtime: 2 },
      servers: { grafana: { output_bytes: 500 } },
      tools: { "grafana.query": {} },
      cache: { hits: 3, misses: 1 },
    }),
  ).toMatchObject({
    updatedAt: 100,
    lifetime: {
      count: 5,
      success: 4,
      failure: 1,
      calls: 8,
      chainCalls: 2,
      p50Ms: 10,
      p95Ms: 50,
      p50OutputBytes: 64,
      p95OutputBytes: 256,
    },
    recent: { count: 2, success: 2 },
    operations: [{ name: "execute", rollup: { count: 5 } }],
    phases: [{ name: "typecheck", count: 5, averageMs: 4, p50Ms: 5, p95Ms: 10, maxMs: 9 }],
    outcomes: [
      { name: "success", count: 4 },
      { name: "upstream_failure", count: 1 },
    ],
    failures: [{ stage: "runtime", count: 2 }],
    upstreamOutputBytes: 500,
    cacheHits: 3,
    cacheMisses: 1,
    serverCount: 1,
    toolCount: 1,
  });
});

test("server manager renders split tabs, stats, discovers, and toggles", async () => {
  const servers: ServerModalState[] = [
    {
      name: "grafana",
      transport: "http",
      auth: "oauth",
      enabled: true,
      connected: false,
      discovered: false,
      toolCount: 0,
      totalToolCount: 0,
      tools: [],
    },
  ];
  const chains: ChainModalState[] = [
    {
      name: "weekly_digest",
      scope: "project",
      description: "Collect Linear issues and post a weekly digest to Slack.",
      nativeTool: "mcp_chain_weekly_digest",
      code: "return {}",
      enabled: true,
      status: "ready",
      inputSchema: {
        type: "object",
        properties: { assignee: { type: "string" } },
        required: ["assignee"],
      },
      outputSchema: {
        type: "object",
        properties: { posted: { type: "boolean" } },
        required: ["posted"],
      },
      dependencies: [
        { kind: "mcp_tool", call: "linear.list_issues", server: "linear" },
        { kind: "mcp_tool", call: "slack.post_message", server: "slack" },
      ],
      staleDependencies: [],
      calledBy: ["monthly_digest"],
    },
  ];
  let component: Component | undefined;
  let overlayOptions: Record<string, unknown> | undefined;
  const serverToggles: Array<{ name: string; enabled: boolean }> = [];
  const toolToggles: Array<{ name: string; enabled: boolean }> = [];
  const settingChanges: Array<{ key: string; value: boolean | number | string }> = [];
  const chainToggles: boolean[] = [];
  const discoveries: string[] = [];
  const revalidated: string[] = [];
  const catalogSearches: string[] = [];
  const addedConfigs: string[] = [];
  let closed = 0;
  let modalResult: ServerManagerResult;

  const ctx = {
    mode: "tui",
    ui: {
      notify() {},
      async custom(factory: ModalFactory, options: Record<string, unknown>) {
        overlayOptions = options;
        component = factory(
          {
            requestRender() {},
            terminal: {
              get rows() {
                return process.stdout.rows ?? 24;
              },
            },
          },
          theme,
          { matches: () => false },
          (result) => {
            closed += 1;
            modalResult = result;
          },
        );
      },
    },
  } as unknown as ExtensionCommandContext;

  await showServerManagerModal(ctx, {
    servers,
    chains,
    settings: { ...DEFAULT_CODEMCP_SETTINGS, jevEnabled: true, disabledTools: {} },
    stats: statsStateFromSnapshot({
      updated_at: 100,
      lifetime: {
        count: 100_000,
        success: 90_000,
        failure: 10_000,
        calls: 200_000,
        chain_calls: 2,
        input_bytes: 100,
        output_bytes: 200,
        duration_ms: { count: 5, average: 12.5, max: 30, buckets: [{ le: 25, count: 5 }] },
        output_size_bytes: { count: 5, buckets: [{ le: 256, count: 5 }] },
      },
      operations: {
        execute: { count: 5, success: 4, failure: 1, duration_ms: { average: 12.5, max: 30 } },
      },
      phases: {
        typecheck: { count: 5, average: 4, max: 9, buckets: [{ le: 5, count: 5 }] },
      },
      outcomes: { success: 4, upstream_failure: 1 },
      failures: { runtime: 1 },
      servers: { grafana: { output_bytes: 500 } },
      cache: { hits: 3, misses: 1 },
    }),
    async onChangeProfile() {
      return { settings: { ...DEFAULT_CODEMCP_SETTINGS }, servers };
    },
    async onSearchRegistry(query, signal) {
      catalogSearches.push(query);
      if (query === "slow") {
        return new Promise<never>((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), { once: true });
        });
      }
      return [
        {
          id: "files-http",
          name: "files",
          title: "Files",
          description: "Read files",
          source: "HTTP files.example.test",
          config: { url: "https://files.example.test/mcp", description: "Read files" },
        },
      ];
    },
    async onAddServer(config) {
      addedConfigs.push(config);
      return {
        name: "files",
        servers: [
          ...servers,
          {
            name: "files",
            transport: "http",
            enabled: true,
            connected: false,
            discovered: false,
            toolCount: 0,
            totalToolCount: 0,
            tools: [],
          },
        ],
      };
    },
    async onSetServerEnabled(server, enabled) {
      serverToggles.push({ name: server.name, enabled });
      return { ...server, enabled };
    },
    async onDiscover(server) {
      discoveries.push(server.name);
      return {
        ...server,
        enabled: true,
        discovered: true,
        toolCount: 1,
        totalToolCount: 1,
        tools: [
          {
            name: "query",
            enabled: true,
            description: "Run a query and return the selected rows from the upstream database.",
          },
        ],
      };
    },
    async onSetToolEnabled(server, tool, enabled) {
      toolToggles.push({ name: tool.name, enabled });
      return {
        ...server,
        toolCount: enabled ? 1 : 0,
        tools: server.tools.map((candidate) =>
          candidate.name === tool.name ? { ...candidate, enabled } : candidate,
        ),
      };
    },
    async onSetSetting(key, value) {
      settingChanges.push({ key, value });
      await Bun.sleep(20);
      return { ...DEFAULT_CODEMCP_SETTINGS, [key]: value, disabledTools: {} };
    },
    async onSetChainEnabled(chain, enabled) {
      chainToggles.push(enabled);
      return chains.map((candidate) =>
        candidate === chain
          ? { ...candidate, enabled, status: enabled ? "ready" : "disabled", busy: false }
          : candidate,
      );
    },
    async onRevalidateChain(chain) {
      revalidated.push(chain.name);
      return chains;
    },
    async onDeleteChain() {
      return chains;
    },
  });

  expect(overlayOptions).toEqual({
    overlay: true,
    overlayOptions: { width: "90%", minWidth: 72, maxHeight: "85%" },
  });
  expect(component).toBeDefined();
  const lines = renderWithRows(component, 90, 0);
  expect(lines[0]).toBe(`╭${"─".repeat(88)}╮`);
  expect(lines.at(-1)).toBe(`╰${"─".repeat(88)}╯`);
  expect(lines.length).toBeLessThanOrEqual(Math.floor(24 * 0.85));
  const header = lines.find((line) => line.includes("[Servers]"));
  expect(header).toContain("CodeMCP");
  expect(lines.join("\n")).toContain("grafana");
  expect(lines.join("\n")).toContain("[D] Discover tools");
  expect(lines.join("\n")).toContain("A add");
  expect(lines.join("\n")).toContain("Report issue: R");

  component?.handleInput?.("A");
  const addMenu = renderWithRows(component, 90, 60).join("\n");
  expect(addMenu).toContain("Add server");
  expect(addMenu).toContain("Search catalog");
  expect(addMenu).toContain("Paste config");
  expect(addMenu).not.toContain("·");
  component?.handleInput?.("\r");
  component?.handleInput?.("files");
  component?.handleInput?.("\r");
  await Bun.sleep(0);
  expect(catalogSearches).toEqual(["files"]);
  expect(renderWithRows(component, 90, 60).join("\n")).toContain("HTTP files.example.test");
  component?.handleInput?.("\r");
  const draft = renderWithRows(component, 90, 60).join("\n");
  expect(draft).toContain('"name": "files"');
  expect(draft).toContain("shift+enter");
  expect(draft).not.toContain("·");
  component?.handleInput?.("\r");
  await Bun.sleep(0);
  expect(addedConfigs[0]).toContain('"url": "https://files.example.test/mcp"');
  expect(servers.map((server) => server.name)).toEqual(["grafana", "files"]);

  component?.handleInput?.("A");
  component?.handleInput?.("\r");
  component?.handleInput?.("slow");
  component?.handleInput?.("\r");
  expect(renderWithRows(component, 90, 60).join("\n")).toContain("Cancel search");
  component?.handleInput?.("\u001b");
  expect(renderWithRows(component, 90, 60).join("\n")).not.toContain("Searching…");
  component?.handleInput?.("\u001b");
  component?.handleInput?.("\u001b");
  expect(catalogSearches).toEqual(["files", "slow"]);
  component?.handleInput?.("\u001b[A");

  component?.handleInput?.("R");
  const problemReportLines = renderWithRows(component, 90, 60).join("\n");
  expect(problemReportLines).toContain("[Settings]");
  expect(problemReportLines).toContain("→ Extension is broken!");
  expect(problemReportLines).toContain("Well, that sucks.");
  for (let index = 0; index < 7; index += 1) component?.handleInput?.("\u001b[A");
  component?.handleInput?.("\t");
  const profileLines = renderWithRows(component, 90, 60).join("\n");
  expect(profileLines).toContain("[Servers]");
  expect(profileLines).toContain("Profile: Base configuration");
  expect(profileLines).not.toContain("[Profiles]");
  expect(closed).toBe(0);

  component?.handleInput?.("d");
  await Bun.sleep(0);
  expect(discoveries).toEqual([]);
  component?.handleInput?.("\u001b");
  component?.handleInput?.("D");
  await Bun.sleep(0);
  expect(discoveries).toEqual(["grafana"]);
  expect(servers[0]?.tools[0]).toMatchObject({ name: "query", enabled: true });
  const wideLines = renderWithRows(component, 140, 60);
  const cardTop = wideLines.findIndex((line) => line.includes("╭─ query"));
  const toolsHeading = wideLines.findIndex((line) => line.includes("TOOLS"));
  expect(cardTop).toBe(toolsHeading + 1);
  expect(wideLines.join("\n")).toContain("Run a query and return");
  expect(wideLines[cardTop]?.match(/│/g)).toHaveLength(3);
  const narrowLines = renderWithRows(component, 90, 60);
  const narrowFooter = narrowLines.findIndex((line) => line.includes("tab chains"));
  expect(narrowLines[narrowFooter - 1]).toContain("╰──");
  expect(narrowLines.join("\n")).toContain("Report issue: R");

  component?.handleInput?.("\u001b[C");
  component?.handleInput?.("\r");
  await Bun.sleep(0);
  expect(toolToggles).toEqual([{ name: "query", enabled: false }]);
  expect(servers[0]?.tools[0]?.enabled).toBe(false);
  expect(servers[0]?.toolCount).toBe(0);

  component?.handleInput?.("\u001b[D");
  component?.handleInput?.("\r");
  await Bun.sleep(0);
  expect(serverToggles).toEqual([{ name: "grafana", enabled: false }]);
  expect(servers[0]?.enabled).toBe(false);
  component?.handleInput?.("D");
  await Bun.sleep(0);
  expect(discoveries).toEqual(["grafana", "grafana"]);
  expect(servers[0]?.enabled).toBe(true);

  component?.handleInput?.("\t");
  const renderedChainLines = renderWithRows(component, 120, 60);
  const chainLines = renderedChainLines.join("\n");
  expect(chainLines).toContain("[Chains]");
  expect(chainLines).toContain("weekly_digest");
  expect(chainLines).toContain("[P]");
  expect(chainLines).toContain("project · ready · mcp_chain_weekly_digest");
  expect(chainLines).toContain("linear.list_issues");
  expect(chainLines).toContain("assignee: string");
  const inputSection = renderedChainLines.findIndex((line) => line.includes("INPUT"));
  const outputSection = renderedChainLines.findIndex((line) => line.includes("OUTPUT"));
  const serversSection = renderedChainLines.findIndex((line) => line.includes("SERVERS"));
  const dependenciesSection = renderedChainLines.findIndex((line) => line.includes("DEPENDENCIES"));
  const calledBySection = renderedChainLines.findIndex((line) => line.includes("CALLED BY"));
  expect(outputSection).toBe(inputSection + 3);
  expect(serversSection).toBe(outputSection + 3);
  expect(dependenciesSection).toBe(serversSection + 3);
  expect(calledBySection).toBe(dependenciesSection + 4);
  component?.handleInput?.("r");
  await Bun.sleep(0);
  expect(revalidated).toEqual([]);
  component?.handleInput?.("\u001b");
  component?.handleInput?.("R");
  await Bun.sleep(0);
  expect(revalidated).toEqual(["weekly_digest"]);
  component?.handleInput?.(" ");
  await Bun.sleep(0);
  expect(chainToggles).toEqual([false]);
  expect(chains[0]?.enabled).toBe(false);
  component?.handleInput?.("r");
  await Bun.sleep(0);
  expect(revalidated).toEqual(["weekly_digest"]);
  component?.handleInput?.("\u001b");
  component?.handleInput?.("R");
  await Bun.sleep(0);
  expect(revalidated).toEqual(["weekly_digest", "weekly_digest"]);

  component?.handleInput?.("\t");
  const statsLines = renderWithRows(component, 100, 60).join("\n");
  expect(statsLines).toContain("[Stats]");
  expect(statsLines).toContain("LOCAL TELEMETRY");
  expect(statsLines).toContain("execute");
  expect(statsLines).toContain("Withheld");
  expect(statsLines).toContain("upstream_failure");
  expect(statsLines).toContain("runtime");
  expect(statsLines).toContain("typecheck");
  expect(statsLines).toContain("100,000 runs");
  const renderStarted = performance.now();
  for (let index = 0; index < 100; index += 1) component?.render(100);
  expect(performance.now() - renderStarted).toBeLessThan(500);

  component?.handleInput?.("\t");
  const settingsLines = (component?.render(90) ?? []).join("\n");
  expect(settingsLines).toContain("[Settings]");
  expect(settingsLines).toContain("Extension is broken!");
  expect(settingsLines).toContain("true");
  component?.handleInput?.("\u001b[C");
  expect((component?.render(90) ?? []).join("\n")).toContain("off");
  await Bun.sleep(25);
  expect(settingChanges).toEqual([{ key: "backgroundWarmup", value: false }]);
  expect((component?.render(90) ?? []).join("\n")).not.toContain("Unsaved changes");
  expect((component?.render(90) ?? []).join("\n")).not.toContain("ctrl+s");

  component?.handleInput?.("\u001b");
  expect(closed).toBe(1);
  expect(modalResult).toBeUndefined();

  component?.handleInput?.("R");
  expect((component?.render(90) ?? []).join("\n")).toContain("Well, that sucks.");
  component?.handleInput?.("\r");
  expect(closed).toBe(2);
  expect(modalResult).toBe("report-problem");
});
