import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const host = 'jichang-baike.blog';
const origin = 'https://' + host;
const args = process.argv.slice(2);
const mode = args.shift();
if (mode === 'init') {
  const key = randomBytes(24).toString('hex');
  await writeFile('indexnow-local.json', JSON.stringify({ key }, null, 2) + '\n', { flag: 'wx' });
  await writeFile('public/' + key + '.txt', key, { flag: 'wx' });
  console.log('IndexNow key 文件已生成。重新构建并部署后再验证公开文件。');
} else if (mode === 'send') {
  if (!args.length) throw new Error('请传入实际变更的 canonical URL，以空格分隔。');
  const { key } = JSON.parse(await readFile('indexnow-local.json', 'utf8'));
  if (!/^[0-9a-f]{48}$/.test(key)) throw new Error('Invalid key');
  const urlList = [...new Set(args.map((input) => {
    const url = new URL(input, origin);
    if (url.origin !== origin || url.username || url.password || url.search || url.hash || !url.pathname.endsWith('/')) {
      throw new Error('仅接受生产域名下无参数且带尾斜线的页面：' + url.pathname);
    }
    return url.href;
  }))];
  if (urlList.length > 500) throw new Error('每次最多提交 500 个变更页面。');
  const keyLocation = origin + '/' + key + '.txt';
  const proof = await fetch(keyLocation, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!proof.ok || (await proof.text()).trim() !== key) throw new Error('生产 key 文件验证失败。');
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
      signal: AbortSignal.timeout(15000)
    });
    console.log(new Date().toISOString(), 'IndexNow HTTP', result.status, 'URLs', urlList.length);
    if (result.status === 200 || result.status === 202) break;
    if (attempt || result.status < 500) throw new Error('提交失败，请检查状态码及部署配置。');
    await new Promise((done) => setTimeout(done, 2000));
  }
} else {
  throw new Error('用法：npm run indexnow -- init，或 npm run indexnow -- send /actual-page/');
}
