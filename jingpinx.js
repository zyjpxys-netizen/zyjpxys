/**
 * 精品X资源 jingpinx.js
 * drpy2 源：首页推荐 / 分类 / 详情 / 搜索 / 播放
 * ------------------------------------------------------------
 * 采集：https://www.jingpinx.com/api.php/provide/vod/（苹果CMS V10 JSON）
 *   站点：https://jingpinx.com   实际接口域名：https://www.jingpinx.com   播放器标识：dplayer（苹果CMS10）
 *   接口总量约 7.1 万条，29 个分类里 15 个有量
 *   注意：分类 1/2/3/4（国产/日本/欧美/动漫）这类顶级分类接口恒返回 0，
 *        必须用子分类；14/22/24/25/26/27/29/30/33/41 也是 0，不要选
 * 播放：单线路 dplayer，vod_play_url 即 m3u8 直链
 *   例：第1集$https://jpxm3u8.com/20261208/xxxx/index.m3u8
 *   抽样 200，Content-Type: application/vnd.apple.mpegURL
 * 2026-12-08 首版
 * ------------------------------------------------------------
 */
var rule = {
    author: 'doubao',
    title: '精品X资源',
    类型: '影视',
    host: 'https://jingpinx.com',
    hostJs: '',
    headers: {'User-Agent': 'MOBILE_UA',
    },
    编码: 'utf-8',
    timeout: 12000,

    url: 'https://www.jingpinx.com/api.php/provide/vod/?ac=detail&t=fyclass&pg=fypage&pagesize=20',
    searchUrl: 'https://www.jingpinx.com/api.php/provide/vod/?ac=detail&wd=**&pg=fypage&pagesize=20',
    detailUrl: 'https://www.jingpinx.com/api.php/provide/vod/?ac=detail&ids=fyid',

    searchable: 1,
    quickSearch: 1,
    filterable: 0,

    class_name: '偷拍自拍&主播网红&淫乱学生妹&乱伦毁三观&嫖妓全过程&国产大制作&中文字幕&燃烧荷尔蒙&AI短剧&黑料不打烊&高清无码&剧情故事',
    class_url: '8&15&12&10&11&9&21&28&42&13&20&32',

    tab_rename: {
        dplayer: 'M3U8线路'
    },

    play_parse: true,
    // drpy2 没配 play_json 时会强制叠加 {jx:0,parse:1}，直链会被再解析一遍 → 黑屏
    // 给一个永远匹配不上的 re，等于不覆盖，完全由 lazy 决定 jx/parse
    play_json: [{re: '^__jingpinx_keep_my_parse__$', json: {}}],

    lazy: $js.toString(() => {
        // m3u8 直链：不做二次解析，APP 直接播放
        var u = input;
        if (u && typeof u === 'object') u = u.url || '';
        input = {parse: 0, url: String(u || ''), jx: 0};
    }),

    推荐: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOME = 'https://www.jingpinx.com/api.php/provide/vod/?ac=detail&pg=1&pagesize=20';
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
            log('精品X资源推荐失败: ' + e.message);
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
            log('精品X资源详情失败: ' + e.message);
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
