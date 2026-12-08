const { execSync } = require('child_process');
const UA = 'Mozilla/5.0';

function req(u) {
    return execSync(`curl.exe -sS -L -m 30 -A "${UA}" "${u}"`, { maxBuffer: 40e6 }).toString('utf8');
}
function codeOf(u) {
    return execSync(`curl.exe -sS -o NUL -m 30 -A "${UA}" -w "%{http_code}" "${u}"`).toString().trim();
}

const page = JSON.parse(req('https://hsckzy001.com/api.php/provide/vod/?ac=detail&pg=2')).list;
let ok = 0;
const bad = [];
for (const it of page.slice(0, 10)) {
    const d = JSON.parse(req('https://hsckzy001.com/api.php/provide/vod/?ac=detail&ids=' + it.vod_id)).list[0];
    const froms = String(d.vod_play_from).split('$$$');
    const urls = String(d.vod_play_url).split('$$$');
    const i = froms.findIndex(f => /m3u8/i.test(f));
    if (i < 0) { bad.push(it.vod_id + ':无m3u8'); console.log(it.vod_id, 'NO_M3U8', froms.join('/')); continue; }
    const u = urls[i].split('$')[1];
    const c = codeOf(u);
    if (c === '200') { ok++; console.log(it.vod_id, 'OK', u.slice(0, 72)); }
    else { bad.push(it.vod_id + ':' + c); console.log(it.vod_id, 'FAIL', c, u.slice(0, 72)); }
}
console.log('\n通过 ' + ok + '/10');
if (bad.length) console.log('失败: ' + bad.join(' | '));
