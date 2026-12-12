#!/usr/bin/env node
/**
 * NexusWork 独立索引仓库零依赖校验与构建脚本（兼容 Node.js 20+）
 * 用法：
 *   node scripts/validate-and-build.mjs            # 校验并生成 market-index.json
 *   node scripts/validate-and-build.mjs --check    # 仅校验并核对 market-index.json 是否已同步（CI 门禁）
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const KEY_RE = /^[a-z0-9][a-z0-9_-]{1,62}$/;
const SEMVER_RE = /^v?\d+\.\d+(\.\d+)?([+-].+)?$/;

function parseSimpleYaml(text) {
  const result = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const k = line.slice(0, idx).trim();
    let v = line.slice(idx + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    result[k] = v;
  }
  return result;
}

function assertRepoRefOrUrl(repoDir, ref, mustBeJson, label) {
  const trimmed = String(ref || '').trim();
  if (!trimmed) throw new Error(`${label} 不能为空`);
  if (/^https?:\/\//i.test(trimmed)) return;
  if (trimmed.startsWith('data:image/')) return;
  const normalized = path.normalize(trimmed);
  if (normalized.startsWith('..') || path.isAbsolute(normalized)) {
    throw new Error(`${label} 存在越界路径：${trimmed}`);
  }
  const full = path.join(repoDir, normalized);
  if (!fs.existsSync(full)) {
    throw new Error(`${label} 引用的仓库文件不存在：${trimmed}`);
  }
  if (mustBeJson) {
    JSON.parse(fs.readFileSync(full, 'utf8'));
  }
}

function loadMeta(repoDir) {
  for (const name of ['registry.yaml', 'registry.yml', 'registry.json']) {
    const p = path.join(repoDir, name);
    if (!fs.existsSync(p)) continue;
    const raw = fs.readFileSync(p, 'utf8');
    const meta = name.endsWith('.json') ? JSON.parse(raw) : parseSimpleYaml(raw);
    if (!meta.name || !String(meta.name).trim()) {
      throw new Error(`${name} 缺少必填字段 name`);
    }
    return meta;
  }
  throw new Error('仓库根目录缺少 registry.yaml 或 registry.json');
}

function scanPlugins(repoDir) {
  const dir = path.join(repoDir, 'plugins');
  if (!fs.existsSync(dir)) return [];
  const seen = new Set();
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
    const entryPath = path.join(dir, ent.name, 'entry.json');
    if (!fs.existsSync(entryPath)) throw new Error(`plugins/${ent.name} 缺少 entry.json`);
    const item = JSON.parse(fs.readFileSync(entryPath, 'utf8'));
    const key = String(item.key || '').trim().toLowerCase();
    if (!KEY_RE.test(key)) throw new Error(`plugins/${ent.name}/entry.json 的 key 不合法: ${item.key}`);
    if (!String(item.displayName || '').trim()) throw new Error(`plugins/${ent.name}/entry.json 缺少 displayName`);
    if (seen.has(key)) throw new Error(`插件 key 重复: ${key}`);
    seen.add(key);

    const version = String(item.version || '1.0.0').trim();
    if (!SEMVER_RE.test(version)) throw new Error(`plugins/${ent.name}/entry.json 的 version 非法: ${version}`);
    if (item.minPlatformVersion && !SEMVER_RE.test(String(item.minPlatformVersion).trim())) {
      throw new Error(`plugins/${ent.name}/entry.json 的 minPlatformVersion 非法`);
    }

    let manifestUrl = String(item.manifestUrl || '').trim();
    if (!manifestUrl && fs.existsSync(path.join(dir, ent.name, 'manifest.json'))) {
      manifestUrl = `plugins/${ent.name}/manifest.json`;
    }
    assertRepoRefOrUrl(repoDir, manifestUrl, true, `plugins/${ent.name} manifestUrl`);

    let readmeUrl = String(item.readmeUrl || '').trim();
    if (!readmeUrl && fs.existsSync(path.join(dir, ent.name, 'README.md'))) {
      readmeUrl = `plugins/${ent.name}/README.md`;
    } else if (readmeUrl) {
      assertRepoRefOrUrl(repoDir, readmeUrl, false, `plugins/${ent.name} readmeUrl`);
    }

    out.push({
      ...item,
      key,
      displayName: String(item.displayName).trim(),
      version,
      manifestUrl,
      ...(readmeUrl ? { readmeUrl } : {}),
    });
  }
  out.sort((a, b) => a.key.localeCompare(b.key));
  return out;
}

function scanBundles(repoDir) {
  const dir = path.join(repoDir, 'bundles');
  if (!fs.existsSync(dir)) return [];
  const seen = new Set();
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
    const bundlePath = path.join(dir, ent.name, 'bundle.json');
    if (!fs.existsSync(bundlePath)) throw new Error(`bundles/${ent.name} 缺少 bundle.json`);
    const doc = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
    const spec = doc.spec || {};
    const blueprint = doc.blueprint || {};
    const key = String(spec.key || '').trim().toLowerCase();
    if (!KEY_RE.test(key)) throw new Error(`bundles/${ent.name}/bundle.json 的 spec.key 不合法: ${spec.key}`);
    if (!String(spec.displayName || '').trim()) throw new Error(`bundles/${ent.name}/bundle.json 缺少 spec.displayName`);
    if (seen.has(key)) throw new Error(`套装 key 重复: ${key}`);
    seen.add(key);

    const version = String(spec.version || '1.0.0').trim();
    if (!SEMVER_RE.test(version)) throw new Error(`bundles/${ent.name}/bundle.json 的 spec.version 非法: ${version}`);
    if (spec.minPlatformVersion && !SEMVER_RE.test(String(spec.minPlatformVersion).trim())) {
      throw new Error(`bundles/${ent.name}/bundle.json 的 spec.minPlatformVersion 非法`);
    }

    const recommendedPlugins = (spec.plugins || [])
      .map((p) => String(p.pluginKey || '').trim())
      .filter(Boolean);
    const readmeUrl = fs.existsSync(path.join(dir, ent.name, 'README.md'))
      ? `bundles/${ent.name}/README.md`
      : undefined;

    out.push({
      key,
      displayName: String(spec.displayName).trim(),
      ...(spec.subtitle ? { subtitle: String(spec.subtitle).trim() } : {}),
      version,
      ...(spec.author ? { author: String(spec.author).trim() } : {}),
      ...(spec.description ? { description: String(spec.description).trim() } : {}),
      manifestUrl: `bundles/${ent.name}/bundle.json`,
      ...(readmeUrl ? { readmeUrl } : {}),
      ...(spec.homepage ? { homepage: String(spec.homepage).trim() } : {}),
      ...(spec.minPlatformVersion ? { minPlatformVersion: String(spec.minPlatformVersion).trim() } : {}),
      ...((blueprint.entityTypes || []).length > 0 ? { entityCount: blueprint.entityTypes.length } : {}),
      ...(recommendedPlugins.length > 0 ? { recommendedPlugins } : {}),
      ...(Array.isArray(spec.tags) && spec.tags.length > 0 ? { tags: spec.tags } : {}),
    });
  }
  out.sort((a, b) => a.key.localeCompare(b.key));
  return out;
}

const repoDir = process.cwd();
const checkOnly = process.argv.includes('--check');
const meta = loadMeta(repoDir);
const plugins = scanPlugins(repoDir);
const bundles = scanBundles(repoDir);

const indexObj = {
  schemaVersion: meta.schemaVersion || '1.0',
  name: String(meta.name).trim(),
  ...(meta.description ? { description: String(meta.description).trim() } : {}),
  ...(meta.maintainer ? { maintainer: String(meta.maintainer).trim() } : {}),
  ...(meta.homepage ? { homepage: String(meta.homepage).trim() } : {}),
  updatedAt: new Date().toISOString(),
  plugins,
  bundles,
};

function canonicalJson(val) {
  if (Array.isArray(val)) return `[${val.map(canonicalJson).join(',')}]`;
  if (val && typeof val === 'object') {
    const keys = Object.keys(val)
      .filter((k) => val[k] !== undefined)
      .sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(val[k])}`).join(',')}}`;
  }
  return JSON.stringify(val);
}

const outPath = path.join(repoDir, 'market-index.json');
if (checkOnly) {
  if (!fs.existsSync(outPath)) {
    console.error('缺少 market-index.json，请先运行 node scripts/validate-and-build.mjs 生成');
    process.exit(1);
  }
  const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  const normA = canonicalJson({ ...existing, updatedAt: '' });
  const normB = canonicalJson({ ...indexObj, updatedAt: '' });
  if (normA !== normB) {
    console.error('market-index.json 与当前 plugins/bundles 目录不一致，请重新运行 node scripts/validate-and-build.mjs 更新');
    process.exit(1);
  }
  console.log(`[validate] 校验通过：${indexObj.name}（${plugins.length} 插件，${bundles.length} 套装）`);
} else {
  fs.writeFileSync(outPath, `${JSON.stringify(indexObj, null, 2)}\n`, 'utf8');
  console.log(`[build] 已生成 ${outPath}：${indexObj.name}（${plugins.length} 插件，${bundles.length} 套装）`);
}
