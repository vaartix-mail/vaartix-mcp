import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const path = (file: string) => new URL(`../${file}`, import.meta.url);
const text = (file: string) => readFileSync(path(file), 'utf8');
const read = (file: string) => JSON.parse(text(file));

const HOSTED = 'https://mcp.vaartix.com';
const pkg = read('package.json');

// Each AI app reads its own plugin files from the repository root. Keep their versions in step
// with package.json, and point every one of them at the hosted server only.

describe('Agent Plugins 1.0 (VS Code, GitHub Copilot, OpenAI Codex)', () => {
  const SPEC = 'https://agent-plugins.org/schemas/1.0.0';

  it('has a root plugin.json with only the portable fields', () => {
    const plugin = read('plugin.json');
    expect(plugin.$schema).toBe(`${SPEC}/plugin.schema.json`);
    expect(plugin.name).toBe('vaartix');
    expect(plugin.version).toBe(pkg.version);
    expect(plugin.license).toBe(pkg.license);
    const allowed = [
      '$schema',
      'name',
      'version',
      'description',
      'author',
      'homepage',
      'repository',
      'license',
      'keywords',
      'extensions',
    ];
    expect(Object.keys(plugin).filter((k) => !allowed.includes(k))).toEqual([]);
    expect(Object.keys(plugin.author).filter((k) => !['name', 'email', 'url'].includes(k))).toEqual(
      [],
    );
  });

  it('mcp.json connects to the hosted server over Streamable HTTP', () => {
    expect(read('mcp.json')).toEqual({
      $schema: `${SPEC}/mcp.schema.json`,
      mcpServers: { vaartix: { type: 'streamable-http', url: HOSTED } },
    });
  });
});

describe('Claude plugin', () => {
  it('has a manifest with this version', () => {
    const plugin = read('.claude-plugin/plugin.json');
    expect(plugin.name).toBe('vaartix');
    expect(plugin.displayName).toBe('Vaartix');
    expect(plugin.version).toBe(pkg.version);
    expect(plugin.license).toBe(pkg.license);
  });

  it('.mcp.json connects to the hosted server over HTTP', () => {
    expect(read('.mcp.json')).toEqual({ mcpServers: { vaartix: { type: 'http', url: HOSTED } } });
  });
});

describe('Cursor plugin', () => {
  it('has a manifest with this version', () => {
    const plugin = read('.cursor-plugin/plugin.json');
    expect(plugin.name).toBe('vaartix');
    expect(plugin.version).toBe(pkg.version);
    expect(plugin.license).toBe(pkg.license);
    expect(existsSync(path(plugin.logo))).toBe(true);
  });

  it('points at its own MCP file, which connects to the hosted server', () => {
    const plugin = read('.cursor-plugin/plugin.json');
    expect(plugin.mcpServers).toBe('.cursor-plugin/mcp.json');
    expect(read(plugin.mcpServers)).toEqual({ mcpServers: { vaartix: { url: HOSTED } } });
  });
});

describe('Gemini CLI extension', () => {
  const ext = read('gemini-extension.json');

  it('has this version and a gallery-safe name', () => {
    expect(ext.name).toBe('vaartix');
    expect(ext.version).toBe(pkg.version);
    expect(ext.description.length).toBeGreaterThan(0);
  });

  it('connects to the hosted server over HTTP, with OAuth discovered from the server', () => {
    expect(ext.mcpServers).toEqual({ vaartix: { type: 'http', url: HOSTED } });
    expect(existsSync(path(ext.contextFileName))).toBe(true);
  });
});

// Agent Skills (agentskills.io): skills/<name>/SKILL.md, with `name` matching the folder and a
// one-line `description`, read by the Claude, Cursor and Agent Plugins formats alike.
describe('Vaartix skill', () => {
  const skill = text('skills/vaartix/SKILL.md');
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
  const field = (key: string) => frontmatter.match(new RegExp(`^${key}: (.+)$`, 'm'))?.[1];

  it('has a name matching its folder and a one-line description', () => {
    expect(field('name')).toBe('vaartix');
    const description = field('description') ?? '';
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(1024);
  });

  // Any address at test.vaartix.com can send, but only these three are simulated recipients.
  it('lists exactly the test recipients that exist', () => {
    const listed = [...skill.matchAll(/^ {3}- `([a-z]+)@test\.vaartix\.com`/gm)].map((m) => m[1]);
    expect(listed).toEqual(['delivered', 'bounced', 'complained']);
  });
});
