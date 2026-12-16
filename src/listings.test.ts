import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const path = (file: string) => new URL(`../${file}`, import.meta.url);
const read = (file: string) => JSON.parse(readFileSync(path(file), 'utf8'));

const HOSTED = 'https://mcp.vaartix.com';

// Cursor plugins and the Gemini CLI extensions gallery read these files from the repository root.
// Keep their versions in step with package.json, and point them at the hosted server only.
describe('Cursor plugin', () => {
  const pkg = read('package.json');

  it('has a manifest with this version', () => {
    const plugin = read('.cursor-plugin/plugin.json');
    expect(plugin.name).toBe('vaartix');
    expect(plugin.version).toBe(pkg.version);
    expect(plugin.license).toBe(pkg.license);
    expect(existsSync(path(plugin.logo))).toBe(true);
  });

  it.each(['mcp.json', '.mcp.json'])('%s connects to the hosted server', (file) => {
    expect(read(file)).toEqual({ mcpServers: { vaartix: { url: HOSTED } } });
  });
});

describe('Gemini CLI extension', () => {
  const pkg = read('package.json');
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
