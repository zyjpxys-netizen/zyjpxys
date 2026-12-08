const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

global.$js = { toString: fn => fn };
global.log = (...a) => console.log('[log]', ...a);
global.request = (url) => {
    const u = String(url).replace(/"/g, '\\"');
    return execSync(`curl.exe -sS -L -m 30 -A "Mozilla/5.0" "${u}"`, { maxBuffer: 40 * 1024 * 1024 }).toString('utf8');
};
let RESULT = null;
global.setResult = r => { RESULT = r; };
global.VOD = null;
global.input = '';

eval(fs.readFileSync(path.join(__dirname, '仓库.js'), 'utf8'));

console.log('=== 1. 推荐 ===');
rule.推荐();
console.log('条数:', RESULT.length);
console.log('首条:', JSON.stringify(RESULT[0]).slice(0, 260));

console.log('\n=== 2. 一级 t=6 第1页 ===');
const u1 = rule.url.replace('fyclass', '6').replace('fypage', '1');
const j1 = JSON.parse(request(u1));
console.log('条数:', j1.list.length, 'total:', j1.total);
const f1 = j1.list[0];
console.log('首条:', f1.vod_id, '|', String(f1.vod_name).slice(0, 26), '|', f1.vod_pic);

console.log('\n=== 3. 二级（线路过滤） ===');
global.input = rule.detailUrl.replace('fyid', String(f1.vod_id));
rule.二级();
console.log('vod_id:', VOD.vod_id);
console.log('vod_name:', String(VOD.vod_name).slice(0, 30));
console.log('play_from:', VOD.vod_play_from);
console.log('play_url:', VOD.vod_play_url);
const m3u8 = String(VOD.vod_play_url).split('$')[1] || '';
console.log('m3u8:', m3u8);

console.log('\n=== 4. m3u8 可达性 ===');
try {
    const head = execSync(`curl.exe -sS -I -m 25 -A "Mozilla/5.0" "${m3u8}"`).toString();
    const code = (head.match(/HTTP\/[\d.]+\s+(\d+)/) || [])[1];
    const ctype = (head.match(/Content-Type:\s*([^\r\n]+)/i) || [])[1];
    console.log('HTTP', code, '| Content-Type:', ctype);
} catch (e) { console.log('HEAD失败:', e.message); }

console.log('\n=== 5. 搜索「制服」 ===');
const us = rule.searchUrl.replace('**', encodeURIComponent('制服')).replace('fypage', '1');
const j2 = JSON.parse(request(us));
console.log('条数:', j2.list.length, 'total:', j2.total, '| 首条:', j2.list[0] && j2.list[0].vod_id);

console.log('\n=== 6. lazy ===');
global.input = m3u8;
rule.lazy();
console.log('lazy输出:', JSON.stringify(input));

console.log('\n=== 7. play_json ===');
console.log('re:', rule.play_json[0].re, '| 对真实地址匹配:', new RegExp(rule.play_json[0].re).test(m3u8));
