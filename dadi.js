/**
 * 大地资源 dadi.js
 * drpy2 源：首页推荐 / 分类 / 详情 / 搜索 / 播放
 * ------------------------------------------------------------
 * 采集：https://dadizy11.com/api.php/provide/vod/（苹果CMS V10 JSON）
 *   站点：https://dadizy11.com   播放器标识：dadim3u8（苹果CMS10）
 *   官方帮助页另外公开了两条同源接口（内容完全一致，本源用本站直连最快）：
 *     https://dadiapi.com/api.php/provide/vod/      2.07s
 *     https://pub.dadiapi.com/api.php/provide/vod/
 *   接口总量约 28.2 万条，29 个分类里 21 个有量，最后 8 个女优名分类全为 0（空壳）
 * 播放：单线路 dadim3u8，vod_play_url 即 m3u8 直链
 *   例：HD$https://2612.dadi2026.com/20261207/xxxx/index.m3u8
 *   抽样 200，Content-Type: application/vnd.apple.mpegURL
 * 2026-12-08 首版
 * ------------------------------------------------------------
 */
var rule = {
    author: 'doubao',
    title: '大地资源',
    类型: '影视',
    host: 'https://dadizy11.com',
    hostJs: '',
    headers: {'User-Agent': 'MOBILE_UA',
    },
    编码: 'utf-8',
    timeout: 12000,

    url: 'https://dadizy11.com/api.php/provide/vod/?ac=detail&t=fyclass&pg=fypage&pagesize=20',
    searchUrl: 'https://dadizy11.com/api.php/provide/vod/?ac=detail&wd=**&pg=fypage&pagesize=20',
    detailUrl: 'https://dadizy11.com/api.php/provide/vod/?ac=detail&ids=fyid',

    searchable: 1,
    quickSearch: 1,
    filterable: 0,

    class_name: '国产精品&AV明星&日韩无码&大秀视频&动漫精品&欧美精品&日韩精品&制服诱惑&中文字幕&巨乳系列&人妻系列&强奸乱伦',
    class_url: '4&28&1&42&20&3&23&25&18&36&16&2',

    tab_rename: {
        dadim3u8: 'M3U8线路'
    },

    play_parse: true,
    // drpy2 没配 play_json 时会强制叠加 {jx:0,parse:1}，直链会被再解析一遍 → 黑屏
    // 给一个永远匹配不上的 re，等于不覆盖，完全由 lazy 决定 jx/parse
    play_json: [{re: '^__dadi_keep_my_parse__$', json: {}}],

    lazy: $js.toString(() => {
        // m3u8 直链：不做二次解析，APP 直接播放
        var u = input;
        if (u && typeof u === 'object') u = u.url || '';
        input = {parse: 0, url: String(u || ''), jx: 0};
    }),

    推荐: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOME = 'https://dadizy11.com/api.php/provide/vod/?ac=detail&pg=1&pagesize=20';
        var out = [];
        try {
            var raw = String(request(HOME, {headers: {'User-Agent': UA}}) || '');
            raw = raw.replace(/^\uFEFF/, '').trim();
            var j = JSON.parse(raw || '{}');
            var list = (j && j.list) || [];
            for (var i = 0; i < list.length && out.length < 15; i++) {
                var it = list[i] || {};
                var pic = String(it.vod_pic || '');
                if (pic.indexOf('//') === 0) pic = 'https:' + pic;
                if (pic && !/^https?:\/\//i.test(pic)) pic = '';
                if (!it.vod_id || !it.vod_name) continue;
                var rk = String(it.vod_remarks || it.vod_year || '');
                out.push({
                    title: it.vod_name,
                    url: String(it.vod_id),
                    pic_url: pic,
                    img: pic,
                    remark: rk,
                    desc: rk
                });
            }
        } catch (e) {
            log('大地资源推荐失败: ' + e.message);
        }
        setResult(out);
    }),

    一级: 'json:list;vod_name;vod_pic;vod_remarks;vod_id',

    二级: $js.toString(() => {
        // 注意：drpy2 的二级是程序块，不能写顶层 return，只能给 VOD 赋值
        var d = {};
        try {
            var raw = String(request(input) || '');
            raw = raw.replace(/^\uFEFF/, '').trim();
            var j = JSON.parse(raw || '{}');
            d = (j && j.list && j.list[0]) || {};
        } catch (e) {
            log('大地资源详情失败: ' + e.message);
        }

        var froms = String(d.vod_play_from || '').split('$$$');
        var lists = String(d.vod_play_url || '').split('$$$');
        var nf = [], nu = [];
        for (var i = 0; i < froms.length; i++) {
            var f = String(froms[i] || '').trim();
            var u = String(lists[i] || '').trim();
            if (!f || !u) continue;
            // 只留真正是 m3u8 直链的线路
            if (u.toLowerCase().indexOf('.m3u8') < 0) continue;
            nf.push(f);
            nu.push(u);
        }
        // 极端情况整条片没有 m3u8 线路：退回原始线路，至少列表不空
        if (!nf.length) {
            for (var k = 0; k < froms.length; k++) {
                if (!froms[k] || !lists[k]) continue;
                nf.push(String(froms[k]).trim());
                nu.push(String(lists[k]).trim());
            }
        }

        var pic = String(d.vod_pic || '');
        if (pic.indexOf('//') === 0) pic = 'https:' + pic;
        VOD = {
            vod_id: d.vod_id,
            vod_name: d.vod_name,
            vod_pic: pic,
            vod_type: d.type_name || '',
            vod_year: d.vod_year || '',
            vod_area: d.vod_area || '',
            vod_actor: d.vod_actor || '',
            vod_director: d.vod_director || '',
            vod_remarks: d.vod_remarks || '',
            vod_content: d.vod_content || d.vod_blurb || '',
            vod_play_from: nf.join('$$$'),
            vod_play_url: nu.join('$$$')
        };
    }),

    搜索: '*'
};
