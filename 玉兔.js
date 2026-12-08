/**
 * 玉兔资源 玉兔.js
 * drpy2 源：首页推荐 / 分类 / 详情 / 搜索 / 播放
 * ------------------------------------------------------------
 * 采集：https://apiyutu.com/api.php/provide/vod/（苹果CMS V10 JSON 接口）
 *   - 列表 ac=detail&t=分类&pg=页码&pagesize=20
 *   - 详情 ac=detail&ids=影片id
 *   - 搜索 ac=detail&wd=关键词&pg=页码&pagesize=20
 * 播放：vod_play_url 直出 m3u8 直链（第1集$https://.../index.m3u8），
 *   JS 只返回 parse:0，APP 直接用地址播放，不做二次解析
 * 说明：接口固定返回 10 条，必须带 pagesize=20 才是 20 条/页
 * 2026-12-08 首版
 * ------------------------------------------------------------
 */
var rule = {
    author: 'doubao',
    title: '玉兔资源',
    类型: '影视',
    host: 'https://apiyutu.com',
    hostJs: '',
    headers: {'User-Agent': 'MOBILE_UA'},
    编码: 'utf-8',
    timeout: 10000,

    url: 'https://apiyutu.com/api.php/provide/vod/?ac=detail&t=fyclass&pg=fypage&pagesize=20',
    searchUrl: 'https://apiyutu.com/api.php/provide/vod/?ac=detail&wd=**&pg=fypage&pagesize=20',
    detailUrl: 'https://apiyutu.com/api.php/provide/vod/?ac=detail&ids=fyid',

    searchable: 1,
    quickSearch: 1,
    filterable: 0,

    class_name: '精品推荐&国产精品&主播秀色&日本有码&日本无码&中文字幕&丝袜OL&自拍偷拍&日本片商&麻豆传媒&探花嫖娼&欧美情色',
    class_url: '20&21&22&23&24&25&33&35&36&57&65&29',

    tab_rename: {
        ytm3u8: '玉兔线路'
    },

    play_parse: true,
    // ★ drpy2 没配 play_json 时会强制叠加 {jx:0,parse:1}，把直链再送去解析一遍 → 黑屏
    //   给一个永远匹配不上的 re，等于不覆盖，完全由 lazy 决定 jx/parse
    play_json: [{re: '^__yt_keep_my_parse__$', json: {}}],

    lazy: $js.toString(() => {
        // m3u8 直链：不做二次解析，APP 直接播放
        var u = input;
        if (u && typeof u === 'object') u = u.url || '';
        input = {parse: 0, url: String(u || ''), jx: 0};
    }),

    推荐: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOME = 'https://apiyutu.com/api.php/provide/vod/?ac=detail&pg=1&pagesize=20';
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
                if (!it.vod_id || !it.vod_name) continue;
                if (!/^https?:\/\//i.test(pic)) pic = '';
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
            log('玉兔推荐失败: ' + e.message);
        }
        setResult(out);
    }),

    一级: 'json:list;vod_name;vod_pic;vod_year;vod_id',

    二级: $js.toString(() => {
        // 注意：drpy2 的二级是程序块，不能写顶层 return，只能给 VOD 赋值
        var d = {};
        try {
            var raw = String(request(input) || '');
            raw = raw.replace(/^\uFEFF/, '').trim();
            var j = JSON.parse(raw || '{}');
            d = (j && j.list && j.list[0]) || {};
        } catch (e) {
            log('玉兔详情失败: ' + e.message);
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
            vod_remarks: d.vod_remarks || d.vod_year || '',
            vod_content: d.vod_content || d.vod_blurb || '',
            vod_play_from: String(d.vod_play_from || 'ytm3u8'),
            vod_play_url: String(d.vod_play_url || '')
        };
    }),

    搜索: '*'
};
