import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const checker = fileURLToPath(new URL('./check-documents.ps1', import.meta.url));
const shell = process.platform === 'win32' ? 'powershell.exe' : 'pwsh';
const write = async (root, path, text) => {
  const file = join(root, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
};
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'qjr-document-check-'));
  const definition = '# 定义\n\n' + ['A', 'B', 'C', 'D', 'E'].map(s => `## ${s} 内容\n\n说明\n`).join('\n')
    + '\n## 文献依据与适用边界\n\n[来源](https://example.com)\n\n[案例](../02-信息图形类型案例/案例录入与回写规范.md)\n';
  for (let i = 1; i <= 5; i++) await write(root, `01-信息图形数据逻辑/${i}.md`, definition);
  for (let i = 1; i <= 18; i++) {
    const tag = i === 18 ? '18-ISOTYPE-基础图形设计方法' : `${String(i).padStart(2, '0')}-标签`;
    for (const path of ['00-标签说明.md', '案例/README.md']) await write(root, `02-信息图形类型案例/${tag}/${path}`, '# 标签\n');
  }
  await write(root, '02-信息图形类型案例/案例录入与回写规范.md', '# 规则\n\n上传已授权，检查后普通推送。\n');
  for (const path of ['README.md', '00-ISOTYPE概念与方法.md', '01-历史与文献/README.md', '02-图符语言与视觉编码/README.md', '03-案例研究/README.md', '04-设计实践/README.md']) {
    await write(root, `03-ISOTYPE信息图/${path}`, '# ISOTYPE\n');
  }
  for (let i = 1; i <= 13; i++) await write(root, `04-Gestalt视觉组织原则/01-规则定义/G${i}.md`, '# 规则\n');
  for (let i = 1; i <= 8; i++) await write(root, `06-XXX主题信息图形设计/${i}/README.md`, '# 阶段\n');
  await write(root, 'notes.md', '# 文献笔记\n\n## 重复标题\n\n## 重复标题\n\n[本页](#重复标题-1)\n');
  await write(root, 'README.md', '# 入口\n\n[跨页](./notes.md#%E9%87%8D%E5%A4%8D%E6%A0%87%E9%A2%98)\n');
  return root;
}
function run(root) {
  const result = spawnSync(shell, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', checker, '-RepositoryRoot', root], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.ok(result.stdout.trim(), result.stderr);
  return { exit: result.status, report: JSON.parse(result.stdout) };
}

test('document checker accepts encoded Chinese anchors and duplicate heading suffixes', async () => {
  const result = run(await fixture());
  assert.equal(result.exit, 0, JSON.stringify(result.report));
  assert.equal(result.report.errors, 0);
  assert.equal(result.report.local_heading_anchors, 2);
});
test('document checker rejects a heading that only appears inside a fenced code block', async () => {
  const root = await fixture();
  await write(root, 'notes.md', '# 文献笔记\n\n## 重复标题\n\n```markdown\n## 伪造标题\n```\n\n[错误锚点](#伪造标题)\n');
  const result = run(root);
  assert.equal(result.exit, 1);
  assert.ok(result.report.details.some(d => d.includes('Broken heading anchor')));
});
test('document checker catches hidden 01 files, HTML images and obsolete upload instructions', async () => {
  const root = await fixture();
  await write(root, '01-信息图形数据逻辑/1.md', '# 定义\n\n<img src="image.png">\n');
  await write(root, '01-信息图形数据逻辑/hidden/extra.md', '# 不应放在 01 的额外文件\n');
  await write(root, '02-信息图形类型案例/案例录入与回写规范.md', '# 规则\n\n待用户确认后才执行上传。\n');
  const result = run(root);
  assert.equal(result.exit, 1);
  for (const expected of ['Image or non-Markdown', 'hide extra files', 'Missing literature scope', 'contradicts the existing upload authorization']) {
    assert.ok(result.report.details.some(d => d.includes(expected)), expected);
  }
});
