/**
 * 小鸡资源 xiaoji.js
 * drpy2 源：首页推荐 / 分类 / 详情 / 搜索 / 播放
 * ------------------------------------------------------------
 * 采集：https://api.xjzyapi.com/provide/vod（苹果CMS V10 JSON）
 *   站点：https://xiaojizy.live   实际接口域名：https://api.xjzyapi.com   播放器标识：xjplayer
 *   站点为 UUCMS 自建系统，官方 /apidoc 同时提供苹果CMS兼容采集接口
 *   苹果CMS JSON：https://api.xjzyapi.com/provide/vod
 *   苹果CMS XML ：https://api.xjzyapi.com/provide/vod?at=xml&ac=list
 *   分类接口     ：https://api.xjzyapi.com/api/channellst
 *   接口总量约 8.6 万条，38 个分类里 32 个有量
 *   注意：分类 1/2/3/4/5/45 接口恒返回 0，不要选
 * 播放：单线路 xjplayer，vod_play_url 即 m3u8 直链，走自家 CDN
 *   例：全集$https://xjzym3u-api.cdn-xj.cc/mov/uphls/20261124/xxxx/yyyy.m3u8
 *   抽样 200，Content-Type: application/vnd.apple.mpegURL
 * 2026-12-08 首版
 * ------------------------------------------------------------
 */
var rule = {
    author: 'doubao',
    title: '小鸡资源',
    类型: '影视',
    host: 'https://xiaojizy.live',
    hostJs: '',
    headers: {'User-Agent': 'MOBILE_UA',
    },
    编码: 'utf-8',
    timeout: 12000,

    url: 'https://api.xjzyapi.com/provide/vod?ac=detail&t=fyclass&pg=fypage&pagesize=20',
    searchUrl: 'https://api.xjzyapi.com/provide/vod?ac=detail&wd=**&pg=fypage&pagesize=20',
    detailUrl: 'https://api.xjzyapi.com/provide/vod?ac=detail&ids=fyid',

    searchable: 1,
    quickSearch: 1,
    filterable: 0,

    class_name: '自拍偷拍&无码高清&日韩精选&激情H漫&乱伦&学生萝莉&性感网红&厂牌经典&经典有码&网曝黑料&主播网红&中文字幕',
    class_url: '16&21&48&32&13&43&24&26&22&14&15&23',

    tab_rename: {
        xjplayer: 'M3U8线路'
    },

    play_parse: true,
    // drpy2 没配 play_json 时会强制叠加 {jx:0,parse:1}，直链会被再解析一遍 → 黑屏
    // 给一个永远匹配不上的 re，等于不覆盖，完全由 lazy 决定 jx/parse
    play_json: [{re: '^__xiaoji_keep_my_parse__$', json: {}}],

    lazy: $js.toString(() => {
        // m3u8 直链：不做二次解析，APP 直接播放
        var u = input;
        if (u && typeof u === 'object') u = u.url || '';
        input = {parse: 0, url: String(u || ''), jx: 0};
    }),

    推荐: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOME = 'https://api.xjzyapi.com/provide/vod?ac=detail&pg=1&pagesize=20';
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
            log('小鸡资源推荐失败: ' + e.message);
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
            log('小鸡资源详情失败: ' + e.message);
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
