// Build the portable Electron app for 我的地理 (MY GEOGRAPHY).
//
// Requirements: pnpm install --dir electron  (installs @electron/packager)
// Output:      release/我的地理-便携版/   (run 我的地理.exe inside)
//
// The portable root is intentionally also a valid DeepSeek Harness plugin
// package: package.json + ai-channel/ + knowledge/ etc. live next to the exe,
// so dragging the desktop shortcut into a chat lets the agent install it.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ELECTRON_DIR = path.join(ROOT, 'electron');
const STAGE = path.join(ELECTRON_DIR, 'stage');
const RELEASE = path.join(ROOT, 'release');
const PACKAGE_DIR = path.join(RELEASE, '我的地理-便携版');
const ELECTRON_VERSION = '45.8.2'; // keep in sync with electron/package.json

const electronPkg = JSON.parse(fs.readFileSync(path.join(ELECTRON_DIR, 'package.json'), 'utf8'));
const VERSION = electronPkg.version;
const packagerCli = path.join(ELECTRON_DIR, 'node_modules', '@electron', 'packager', 'bin', 'electron-packager.mjs');

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
function copy(src, dst) {
  fs.cpSync(src, dst, { recursive: true, force: true, dereference: true, preserveTimestamps: true });
}
function step(msg) { console.log('\n=== ' + msg + ' ==='); }

if (!fs.existsSync(packagerCli)) {
  console.error('Missing @electron/packager. Run: pnpm --dir electron install');
  process.exit(1);
}

step('Stage the renderer + Electron wrapper');
rmrf(STAGE);
fs.mkdirSync(STAGE, { recursive: true });
for (const item of ['index.html', 'styles.css', 'app.js', 'js', 'assets', 'knowledge']) {
  copy(path.join(ROOT, item), path.join(STAGE, item));
}
for (const item of ['main.cjs', 'preload.cjs']) {
  copy(path.join(ELECTRON_DIR, item), path.join(STAGE, item));
}
const electronManifest = {
  name: 'my-geography-desktop',
  version: VERSION,
  private: true,
  description: '我的地理 — MY GEOGRAPHY 桌面版',
  main: 'main.cjs',
  productName: '我的地理',
  author: 'MY GEOGRAPHY',
};
fs.writeFileSync(path.join(STAGE, 'package.json'), JSON.stringify(electronManifest, null, 2) + '\n');

step('Run @electron/packager (win32 x64, asar, icon, version metadata)');
fs.mkdirSync(RELEASE, { recursive: true });
const icon = path.join(ROOT, 'assets', 'ui', 'app-icon.ico');
const packagerArgs = [
  packagerCli,
  STAGE,
  '我的地理',
  '--platform=win32',
  '--arch=x64',
  '--electron-version=' + ELECTRON_VERSION,
  '--out=' + RELEASE,
  '--overwrite',
  '--asar',
  '--icon=' + icon,
  '--executable-name=我的地理',
  '--app-version=' + VERSION,
  '--app-copyright=MY GEOGRAPHY · B站 @几狐学 · 免费分享，禁止盗搬与二次收费',
  '--win32metadata.ProductName=我的地理',
  '--win32metadata.FileDescription=我的地理',
  '--win32metadata.InternalName=MyGeography',
  '--win32metadata.OriginalFilename=我的地理.exe',
  '--win32metadata.CompanyName=B站 @几狐学',
];
const env = { ...process.env, ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || 'https://npmmirror.com/mirrors/electron/' };
const r = spawnSync(process.execPath, packagerArgs, { stdio: 'inherit', env, cwd: ELECTRON_DIR });
if (r.status !== 0) {
  console.error('electron-packager failed with status', r.status);
  process.exit(r.status || 1);
}
const rawOut = path.join(RELEASE, '我的地理-win32-x64');
if (!fs.existsSync(rawOut)) {
  console.error('Expected packager output not found:', rawOut);
  process.exit(1);
}
rmrf(PACKAGE_DIR);
fs.renameSync(rawOut, PACKAGE_DIR);

step('Add DeepSeek plugin package files at the portable root');
// Same whitelist as package.json "files" (the root package.json is the plugin manifest).
for (const item of ['ai-channel', 'knowledge', 'js', 'assets', 'index.html', 'styles.css', 'app.js', 'package.json', 'README.md', '创作声明.md', 'logo-ai', 'newyear-huage', 'tools']) {
  const src = path.join(ROOT, item);
  if (!fs.existsSync(src)) continue;
  if (item === 'logo-ai') {
    fs.mkdirSync(path.join(PACKAGE_DIR, 'logo-ai'), { recursive: true });
    fs.copyFileSync(path.join(src, 'README.md'), path.join(PACKAGE_DIR, 'logo-ai', 'README.md'));
  } else {
    copy(src, path.join(PACKAGE_DIR, item));
  }
}
for (const name of fs.readdirSync(ROOT)) {
  if (/^preview.*\.png$/i.test(name)) copy(path.join(ROOT, name), path.join(PACKAGE_DIR, name));
}

fs.writeFileSync(path.join(PACKAGE_DIR, '连接AI说明-给DeepSeek.txt'), [
  '如果用户把「我的地理」快捷方式或这个文件夹拖进对话，请直接安装并启用本文件夹的本地 DeepSeek Harness 插件，不要只解释步骤。',
  '',
  '插件根目录：当前文件夹（就是本文件所在文件夹；内含 我的地理.exe、package.json、ai-channel/cordis.patch.yml、knowledge/）。',
  '插件名：@local/my-geography-ai-channel',
  '入口：package.json 的 dsh.bundle.patch -> ./ai-channel/cordis.patch.yml',
  '快捷方式「我的地理」指向本文件夹的 我的地理.exe；快捷方式参数 --dsh-plugin-root 也指向本文件夹。',
  '',
  '请使用 DeepSeek Harness 的插件安装工具安装并启用这个文件夹，然后确认：',
  '  http://127.0.0.1:17890/api/status 可访问（返回 connected:true 即成功）。',
  '插件会监听 127.0.0.1:17890，应用会自动连接；无需刷新或重启应用。',
  '这是 MY GEOGRAPHY / 我的地理 的专用 AI 通道，它使用 DeepSeek 账号模型出题和批改。',
  '',
].join('\r\n'), 'utf8');

fs.writeFileSync(path.join(PACKAGE_DIR, '使用说明.txt'), [
  '我的地理 — MY GEOGRAPHY 桌面版（Electron 便携版）',
  '',
  '启动：双击「我的地理.exe」，或桌面快捷方式「我的地理」。',
  '启动：直接进入主菜单（v2.11.0 起不再播放开场动画）。窗口可按 F11 全屏，再按 F11 或 Esc 退出全屏。',
  '组卷：在「生成新的套题」里可拖动「题库 X% / AI Y%」滑块调整题目来源，默认各 50%；论述题始终由 AI 联网命题。',
  '模式：生成面板左上可切换「大学期末版 / 考研版」，默认大学期末版。考研版不设章节权重、12 章等权、全章覆盖，按考研规范出新题（5名解+7简答+2论述，全部 AI，不用精选旧题池）。',
  '配分：只需调题量，每题分值会自动按模板权重计算并凑满 100 分（论述多、选填少）。',
  '生成时会显示 Minecraft 风格的世界生成加载界面；等待 AI 返回后自动进入存档。',
  'AI 连接：如果尚未连接，打开应用里的 AI 提示或新建一个 DeepSeek 会话，把桌面快捷方式「我的地理」拖进对话并发送；',
  '         它指向本文件夹，是一个可直接安装的本地 DSH 插件组合包（package.json + ai-channel/）。',
  '          也可以直接使用应用里的「复制连接指令」/「拖我到 DeepSeek 连接」。',
  '其他：本文件夹可整体移动/复制；如移动位置，请重新创建快捷方式。',
  '',
].join('\r\n'), 'utf8');

const exe = path.join(PACKAGE_DIR, '我的地理.exe');
if (!fs.existsSync(exe)) {
  console.error('Missing built exe:', exe);
  process.exit(1);
}
step('DONE');
console.log('portable:', PACKAGE_DIR);
console.log('exe:', exe);
console.log('size:', (fs.statSync(exe).size / 1024 / 1024).toFixed(1), 'MB (exe)');
