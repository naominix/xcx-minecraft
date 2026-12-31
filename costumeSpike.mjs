// costumeSpike.mjs — temporary spike, NOT for production.
//
// Purpose: verify, on the real editor, whether an Xcratch extension
// can read the pixel data of the executing sprite's current costume.
// It tries several extraction routes, reports what each route found
// (console + on-page overlay + reporter block), and never throws.
//
// Delete after the costume-to-blocks design is decided.

const EXTENSION_ID = 'costumeSpike';

const ICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">' +
    '<rect width="80" height="80" rx="14" fill="#7a4fd0"/>' +
    '<rect x="14" y="14" width="16" height="16" fill="#ffffff"/>' +
    '<rect x="32" y="14" width="16" height="16" fill="#ffd23f"/>' +
    '<rect x="14" y="32" width="16" height="16" fill="#3fa7d6"/>' +
    '<rect x="32" y="32" width="16" height="16" fill="#ee6352"/>' +
    '<rect x="50" y="50" width="16" height="16" fill="#ffffff"/>' +
    '</svg>');

const entry = {
    name: 'コスチューム確認スパイク',
    extensionId: EXTENSION_ID,
    extensionURL: '',
    collaborator: 'naominix',
    iconURL: ICON,
    insetIconURL: ICON,
    description: '現在のコスチュームのピクセルが拡張から読めるかを確認する一時的なスパイク',
    tags: [],
    featured: false,
    disabled: false,
    bluetoothRequired: false,
    internetConnectionRequired: false,
    setFormatMessage: function () {},
    translationMap: {ja: {}, en: {}}
};

// Pure helper: summarize RGBA pixel data.
function analyzePixels(data, width, height) {
    let opaque = 0;
    const colors = new Map();
    let minX = width, minY = height, maxX = -1, maxY = -1;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            if (data[i + 3] > 10) {
                opaque++;
                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
                const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
                colors.set(key, (colors.get(key) || 0) + 1);
            }
        }
    }
    const top = [...colors.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([rgb, n]) => '#' + rgb.toString(16).padStart(6, '0') + '×' + n);
    return {
        width, height, opaque,
        colorCount: colors.size,
        bbox: maxX < 0 ? null : {minX, minY, maxX, maxY},
        top
    };
}

function describeAnalysis(label, a) {
    const bbox = a.bbox
        ? `範囲 x${a.bbox.minX}-${a.bbox.maxX} y${a.bbox.minY}-${a.bbox.maxY}`
        : '範囲なし（全透明）';
    return `${label}: ${a.width}x${a.height} 不透明${a.opaque}px 色数${a.colorCount} ${bbox} 主な色 ${a.top.join(' ')}`;
}

function makeCanvas(width, height) {
    if (typeof document !== 'undefined' && document.createElement) {
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        return c;
    }
    if (typeof OffscreenCanvas !== 'undefined') {
        return new OffscreenCanvas(width, height);
    }
    return null;
}

// Draw a drawable (Image / ImageBitmap / canvas) and analyze pixels.
function analyzeDrawable(label, drawable, width, height) {
    const canvas = makeCanvas(width, height);
    if (!canvas) return `${label}: canvasが作れない`;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(drawable, 0, 0, width, height);
    const img = ctx.getImageData(0, 0, width, height);
    return describeAnalysis(label, analyzePixels(img.data, width, height));
}

class CostumeSpikeBlocks {
    constructor(runtime) {
        this.runtime = runtime;
        this.lastSummary = '未実行';
    }

    static get EXTENSION_NAME() {
        return 'コスチューム確認スパイク';
    }

    static get EXTENSION_ID() {
        return EXTENSION_ID;
    }

    getInfo() {
        return {
            id: EXTENSION_ID,
            name: 'コスチューム確認',
            menuIconURI: ICON,
            blockIconURI: ICON,
            blocks: [
                {
                    opcode: 'checkCostume',
                    blockType: 'command',
                    text: 'コスチュームのピクセルを確認する',
                    arguments: {}
                },
                {
                    opcode: 'lastReport',
                    blockType: 'reporter',
                    text: 'コスチューム確認の結果',
                    arguments: {}
                }
            ]
        };
    }

    lastReport() {
        return this.lastSummary;
    }

    async checkCostume(args, util) {
        const lines = [];
        const log = (s) => {
            lines.push(s);
            try { console.log('[costume-spike] ' + s); } catch (e) { /* ignore */ }
        };
        let summary = 'NG: 経路なし';
        try {
            summary = await this.runChecks(log, util);
        } catch (e) {
            log('全体エラー: ' + (e && e.message ? e.message : String(e)));
            summary = 'NG: ' + (e && e.message ? e.message : String(e));
        }
        this.lastSummary = summary;
        log('結果: ' + summary);
        this.showOverlay(lines);
        return summary;
    }

    async runChecks(log, util) {
        // --- environment ---
        log('環境: window=' + typeof window +
            ' document=' + typeof document +
            ' OffscreenCanvas=' + typeof OffscreenCanvas +
            ' createImageBitmap=' + typeof createImageBitmap);
        try {
            if (typeof navigator !== 'undefined') log('UA: ' + navigator.userAgent);
        } catch (e) { /* ignore */ }

        // --- target / costume ---
        const target = util && util.target;
        log('util=' + !!util + ' util.target=' + !!target);
        if (!target) return 'NG: util.target がない';
        const targetName = (target.getName && target.getName()) ||
            (target.sprite && target.sprite.name) || '(不明)';
        log('スプライト: ' + targetName + ' isStage=' + !!target.isStage);

        const costumes = target.getCostumes ? target.getCostumes() : null;
        log('コスチューム数: ' + (costumes ? costumes.length : '取得不可') +
            ' 現在: ' + target.currentCostume);
        if (!costumes || !costumes.length) return 'NG: コスチューム一覧が取れない';
        const costume = costumes[target.currentCostume] || costumes[0];
        log('コスチューム: name=' + costume.name +
            ' dataFormat=' + costume.dataFormat +
            ' bitmapResolution=' + costume.bitmapResolution +
            ' size=' + JSON.stringify(costume.size) +
            ' skinId=' + costume.skinId +
            ' assetId=' + String(costume.assetId).slice(0, 12) + '…');
        log('コスチュームのキー: ' + Object.keys(costume).join(','));

        const successes = [];

        // --- route B: renderer skin ---
        try {
            const renderer = this.runtime && this.runtime.renderer;
            log('renderer=' + !!renderer +
                ' _allSkins=' + (renderer && renderer._allSkins ? renderer._allSkins.length : 'なし'));
            const skin = renderer && renderer._allSkins
                ? renderer._allSkins[costume.skinId] : null;
            if (skin) {
                log('skin: ' + (skin.constructor && skin.constructor.name) +
                    ' キー: ' + Object.keys(skin).join(','));
                for (const key of ['_image', '_svgImage', 'image', '_canvas', 'canvas']) {
                    const cand = skin[key];
                    if (!cand) continue;
                    const w = cand.naturalWidth || cand.width;
                    const h = cand.naturalHeight || cand.height;
                    log('skin.' + key + ': ' + (cand.constructor && cand.constructor.name) +
                        ' ' + w + 'x' + h);
                    if (w && h) {
                        const r = analyzeDrawable('経路B(skin.' + key + ')', cand, w, h);
                        log(r);
                        if (r.includes('不透明')) successes.push(r);
                    }
                }
            }
        } catch (e) {
            log('経路Bエラー: ' + (e && e.message ? e.message : String(e)));
        }

        // --- route C: costume.asset data ---
        try {
            const asset = costume.asset;
            log('costume.asset=' + !!asset +
                (asset ? ' キー: ' + Object.keys(asset).join(',') : ''));
            if (asset && asset.data) {
                const len = asset.data.length !== undefined ? asset.data.length : '(不明)';
                log('asset.data: ' + (asset.data.constructor && asset.data.constructor.name) +
                    ' 長さ=' + len + ' dataFormat=' + asset.dataFormat);
                const r = await this.decodeAndAnalyze(
                    '経路C(asset.data)', asset.data, costume.dataFormat);
                log(r);
                if (r.includes('不透明')) successes.push(r);
            }
        } catch (e) {
            log('経路Cエラー: ' + (e && e.message ? e.message : String(e)));
        }

        // --- route D: storage.load ---
        try {
            const storage = this.runtime && this.runtime.storage;
            log('storage=' + !!storage + ' load=' + !!(storage && storage.load));
            if (storage && storage.load && costume.assetId) {
                const assetType = costume.dataFormat === 'svg' ? 'ImageVector' : 'ImageBitmap';
                const asset = await storage.load(assetType, costume.assetId, costume.dataFormat);
                log('storage.load結果: ' + !!asset +
                    (asset && asset.data ? ' data長さ=' + asset.data.length : ''));
                if (asset && asset.data) {
                    const r = await this.decodeAndAnalyze(
                        '経路D(storage)', asset.data, costume.dataFormat);
                    log(r);
                    if (r.includes('不透明')) successes.push(r);
                }
            }
        } catch (e) {
            log('経路Dエラー: ' + (e && e.message ? e.message : String(e)));
        }

        if (successes.length) {
            return 'OK ' + successes[0];
        }
        return 'NG: どの経路でもピクセルが取れなかった';
    }

    async decodeAndAnalyze(label, data, dataFormat) {
        const mime = dataFormat === 'svg' ? 'image/svg+xml' : 'image/png';
        let bytes = data;
        if (typeof data === 'string') {
            bytes = new TextEncoder().encode(data);
        }
        const blob = new Blob([bytes], {type: mime});
        let drawable = null;
        let w = 0, h = 0;
        if (typeof createImageBitmap !== 'undefined') {
            drawable = await createImageBitmap(blob);
            w = drawable.width;
            h = drawable.height;
        } else if (typeof Image !== 'undefined' && typeof URL !== 'undefined') {
            const url = URL.createObjectURL(blob);
            try {
                drawable = await new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => resolve(img);
                    img.onerror = reject;
                    img.src = url;
                });
                w = drawable.naturalWidth;
                h = drawable.naturalHeight;
            } finally {
                URL.revokeObjectURL(url);
            }
        }
        if (!drawable || !w || !h) return label + ': デコードできない';
        return analyzeDrawable(label, drawable, w, h);
    }

    showOverlay(lines) {
        try {
            if (typeof document === 'undefined' || !document.body) return;
            const old = document.getElementById('costume-spike-overlay');
            if (old) old.remove();
            const div = document.createElement('div');
            div.id = 'costume-spike-overlay';
            div.style.cssText = 'position:fixed;top:12px;right:12px;z-index:99999;' +
                'max-width:560px;max-height:80vh;overflow:auto;background:#1e1e2e;' +
                'color:#e8e8f0;padding:14px 16px;border-radius:10px;' +
                'font:12px/1.6 monospace;white-space:pre-wrap;word-break:break-all;' +
                'box-shadow:0 4px 24px rgba(0,0,0,.4)';
            const close = document.createElement('button');
            close.textContent = '閉じる';
            close.style.cssText = 'float:right;margin-left:12px;cursor:pointer';
            close.onclick = () => div.remove();
            div.appendChild(close);
            div.appendChild(document.createTextNode(lines.join('\n')));
            document.body.appendChild(div);
        } catch (e) { /* overlay is best-effort */ }
    }
}

export {entry, CostumeSpikeBlocks as blockClass};
