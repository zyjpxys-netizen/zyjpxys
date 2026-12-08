/**
 * 滴滴资源 didi.js
 * drpy2 源：首页推荐 / 分类 / 详情 / 搜索 / 播放（多域名自动重试版）
 * ------------------------------------------------------------
 * 采集：https://didizy.com/api.php/provide/vod/（苹果CMS V10 JSON）
 *   站点：https://didizy.com   播放器标识：didi（苹果CMS10）
 *   ★ 该站接口有概率性风控：官方公开的 api.ddapi.cc 实测 4 次里 2 次返回 302
 *      跳转到广告页 https://faccc.cc/ ，本站 didizy.com 也会偶发跳转 / 返回 HTML
 *      → 本源做了「多域名 x 多轮」自动重试：didizy.com → www.didizy.com → api.ddapi.cc
 *        每个域名试 2 轮，命中合法 JSON 立刻返回，推荐/一级/二级/搜索四处全部走这套重试
 *   接口总量约 4.8 万条，28 个分类里 23 个有量
 *   注意：片库集中在「国产专区」(3.7 万)，其余分类量都很小；
 *        分类 23/40/41/42/44 接口恒返回 0，不要选
 * 播放：单线路 didi，vod_play_url 即 m3u8 直链
 *   例：HD$https://v.didibo2.com/20261206/xxxx/index.m3u8
 * 2026-12-08 首版
 * ------------------------------------------------------------
 */
var rule = {
    author: 'doubao',
    title: '滴滴资源',
    类型: '影视',
    host: 'https://didizy.com',
    hostJs: '',
    headers: {'User-Agent': 'MOBILE_UA'},
    编码: 'utf-8',
    timeout: 12000,

    url: 'https://didizy.com/api.php/provide/vod/?ac=detail&t=fyclass&pg=fypage&pagesize=20',
    searchUrl: 'https://didizy.com/api.php/provide/vod/?ac=detail&wd=**&pg=fypage&pagesize=20',
    detailUrl: 'https://didizy.com/api.php/provide/vod/?ac=detail&ids=fyid',

    searchable: 1,
    quickSearch: 1,
    filterable: 0,

    class_name: '国产专区&主播视讯&三级伦理&其他传媒&麻豆传媒&欧美性爱&水果派解说&天美传媒&台湾swag&星空无限&91制片厂&SM调教',
    class_url: '20&22&37&36&29&43&28&32&35&34&30&45',

    tab_rename: {
        didi: 'M3U8线路'
    },

    play_parse: true,
    // drpy2 没配 play_json 时会强制叠加 {jx:0,parse:1}，直链会被再解析一遍 → 黑屏
    // 给一个永远匹配不上的 re，等于不覆盖，完全由 lazy 决定 jx/parse
    play_json: [{re: '^__didi_keep_my_parse__$', json: {}}],

    lazy: $js.toString(() => {
        // m3u8 直链：不做二次解析，APP 直接播放
        var u = input;
        if (u && typeof u === 'object') u = u.url || '';
        input = {parse: 0, url: String(u || ''), jx: 0};
    }),

    推荐: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOSTS = ['https://didizy.com', 'https://www.didizy.com', 'https://api.ddapi.cc'];
        var REF = '';
        // 多域名 x 2 轮重试：命中合法 JSON 立即返回；只有空结果时记住后继续试别的域名
        function jget(p) {
            var empty = null;
            for (var h = 0; h < HOSTS.length; h++) {
                for (var t = 0; t < 2; t++) {
                    try {
                        var opt = {headers: {'User-Agent': UA}};
        if (REF) opt.headers['Referer'] = REF;
                        var raw = String(request(HOSTS[h] + p, opt) || '');
                        raw = raw.replace(/^\uFEFF/, '').trim();
                        if (raw.charAt(0) !== '{') continue;
                        var j = JSON.parse(raw);
                        if (j && j.list && j.list.length) return j;
                        if (j && typeof j === 'object') empty = j;
                    } catch (e) { }
                }
            }
            return empty;
        }
        var out = [];
        var j = jget('/api.php/provide/vod/?ac=detail&pg=1&pagesize=20');
        var list = (j && j.list) || [];
        for (var i = 0; i < list.length && out.length < 15; i++) {
            var it = list[i] || {};
            var pic = String(it.vod_pic || '');
            if (pic.indexOf('//') === 0) pic = 'https:' + pic;
            if (pic && !/^https?:\/\//i.test(pic)) pic = '';
            if (!it.vod_id || !it.vod_name) continue;
            var rk = String(it.vod_remarks || it.vod_year || '');
            out.push({title: it.vod_name, url: String(it.vod_id), pic_url: pic, img: pic, remark: rk, desc: rk});
        }
        if (!out.length) log('滴滴资源推荐为空（接口全部重试失败）');
        setResult(out);
    }),

    一级: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOSTS = ['https://didizy.com', 'https://www.didizy.com', 'https://api.ddapi.cc'];
        var REF = '';
        // 多域名 x 2 轮重试：命中合法 JSON 立即返回；只有空结果时记住后继续试别的域名
        function jget(p) {
            var empty = null;
            for (var h = 0; h < HOSTS.length; h++) {
                for (var t = 0; t < 2; t++) {
                    try {
                        var opt = {headers: {'User-Agent': UA}};
        if (REF) opt.headers['Referer'] = REF;
                        var raw = String(request(HOSTS[h] + p, opt) || '');
                        raw = raw.replace(/^\uFEFF/, '').trim();
                        if (raw.charAt(0) !== '{') continue;
                        var j = JSON.parse(raw);
                        if (j && j.list && j.list.length) return j;
                        if (j && typeof j === 'object') empty = j;
                    } catch (e) { }
                }
            }
            return empty;
        }
        // input 是引擎替换好 fyclass/fypage 的完整 URL，只取 path+query 再拼域名
        var p = String(input || '').replace(/^https?:\/\/[^\/]+/, '');
        var j = jget(p);
        var list = (j && j.list) || [];
        var out = [];
        for (var i = 0; i < list.length; i++) {
            var it = list[i] || {};
            if (!it.vod_id || !it.vod_name) continue;
            var pic = String(it.vod_pic || '');
            if (pic.indexOf('//') === 0) pic = 'https:' + pic;
            out.push({
                vod_name: it.vod_name,
                vod_pic: pic,
                vod_remarks: String(it.vod_remarks || ''),
                vod_id: String(it.vod_id)
            });
        }
        setResult(out);
    }),

    二级: $js.toString(() => {
        // 注意：drpy2 的二级是程序块，不能写顶层 return，只能给 VOD 赋值
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOSTS = ['https://didizy.com', 'https://www.didizy.com', 'https://api.ddapi.cc'];
        var REF = '';
        // 多域名 x 2 轮重试：命中合法 JSON 立即返回；只有空结果时记住后继续试别的域名
        function jget(p) {
            var empty = null;
            for (var h = 0; h < HOSTS.length; h++) {
                for (var t = 0; t < 2; t++) {
                    try {
                        var opt = {headers: {'User-Agent': UA}};
        if (REF) opt.headers['Referer'] = REF;
                        var raw = String(request(HOSTS[h] + p, opt) || '');
                        raw = raw.replace(/^\uFEFF/, '').trim();
                        if (raw.charAt(0) !== '{') continue;
                        var j = JSON.parse(raw);
                        if (j && j.list && j.list.length) return j;
                        if (j && typeof j === 'object') empty = j;
                    } catch (e) { }
                }
            }
            return empty;
        }
        var p = String(input || '').replace(/^https?:\/\/[^\/]+/, '');
        var j = jget(p);
        var d = (j && j.list && j.list[0]) || {};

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

    搜索: $js.toString(() => {
        var UA = 'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        var HOSTS = ['https://didizy.com', 'https://www.didizy.com', 'https://api.ddapi.cc'];
        var REF = '';
        // 多域名 x 2 轮重试：命中合法 JSON 立即返回；只有空结果时记住后继续试别的域名
        function jget(p) {
            var empty = null;
            for (var h = 0; h < HOSTS.length; h++) {
                for (var t = 0; t < 2; t++) {
                    try {
                        var opt = {headers: {'User-Agent': UA}};
        if (REF) opt.headers['Referer'] = REF;
                        var raw = String(request(HOSTS[h] + p, opt) || '');
                        raw = raw.replace(/^\uFEFF/, '').trim();
                        if (raw.charAt(0) !== '{') continue;
                        var j = JSON.parse(raw);
                        if (j && j.list && j.list.length) return j;
                        if (j && typeof j === 'object') empty = j;
                    } catch (e) { }
                }
            }
            return empty;
        }
        var kw = String(input || '').trim();
        var j = kw ? jget('/api.php/provide/vod/?ac=detail&wd=' + encodeURIComponent(kw) + '&pg=1&pagesize=20') : null;
        var list = (j && j.list) || [];
        var out = [];
        for (var i = 0; i < list.length; i++) {
            var it = list[i] || {};
            if (!it.vod_id || !it.vod_name) continue;
            var pic = String(it.vod_pic || '');
            if (pic.indexOf('//') === 0) pic = 'https:' + pic;
            out.push({
                vod_name: it.vod_name,
                vod_pic: pic,
                vod_remarks: String(it.vod_remarks || ''),
                vod_id: String(it.vod_id)
            });
        }
        setResult(out);
    })
};
