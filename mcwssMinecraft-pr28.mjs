/**
 * Minecraft (mcwss-microbit) extension for Xcratch.
 *
 * Where this file can live: the Xcratch editor is a public https
 * site, and browsers will not load a module from a plain http
 * address on the local network, so for classroom use this file
 * is hosted at a public https URL (GitHub Pages, like the other
 * Xcratch extensions). The app also serves it
 * (GET /scratch/mcwssMinecraft.mjs, with the current token substituted
 * in), which remains handy for development.
 *
 * How it finds the app: the "start" block takes the app link the
 * Web UI shows (http://<pc-address>:8080/?token=...). The link is
 * stored in the project, and its origin and token become the API
 * destination. With no link given, the extension probes the
 * origin it was loaded from - which is the app itself in the
 * app-served case.
 *
 * The API calls themselves go from the https editor page to the
 * http app on the local network. Modern Chrome allows that once
 * the user grants the Local Network Access permission prompt;
 * declaring targetAddressSpace on the fetch is what tells the
 * browser the request is a local-network one.
 *
 * There are no reporter blocks: the Minecraft websocket protocol
 * cannot read game state back, and the turtle's state lives in
 * the app, not in the game.
 */

let formatMessage = message => message.defaultMessage || message.default;

const translate = (id, defaultText) => formatMessage({
    id: `mcwssMinecraft.${id}`,
    default: defaultText,
    defaultMessage: defaultText,
    description: id
});

const EXTENSION_ID = 'mcwssMinecraft';
const API_VERSION = 1;

// Category / block icon: a top-down Minecraft-style turtle carrying a
// diamond sword diagonally on its shell (16x16 pixel art, SVG).
const EXTENSION_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgc2hhcGUtcmVuZGVyaW5nPSJjcmlzcEVkZ2VzIj48cmVjdCB4PSI2IiB5PSIwIiB3aWR0aD0iNCIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iNSIgeT0iMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzg2YzA2YyIvPjxyZWN0IHg9IjYiIHk9IjEiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxODE4MTgiLz48cmVjdCB4PSI3IiB5PSIxIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iOSIgeT0iMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzE4MTgxOCIvPjxyZWN0IHg9IjEwIiB5PSIxIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iNSIgeT0iMiIgd2lkdGg9IjYiIGhlaWdodD0iMSIgZmlsbD0iIzg2YzA2YyIvPjxyZWN0IHg9IjIiIHk9IjMiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM4NmMwNmMiLz48cmVjdCB4PSI1IiB5PSIzIiB3aWR0aD0iNiIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iMTIiIHk9IjMiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM4NmMwNmMiLz48cmVjdCB4PSIxIiB5PSI0IiB3aWR0aD0iMyIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjUiIHk9IjQiIHdpZHRoPSI1IiBoZWlnaHQ9IjEiIGZpbGw9IiM3OWI2NTciLz48cmVjdCB4PSIxMCIgeT0iNCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2EwZmFlZSIvPjxyZWN0IHg9IjExIiB5PSI0IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNGRlMmQwIi8+PHJlY3QgeD0iMTIiIHk9IjQiIHdpZHRoPSIzIiBoZWlnaHQ9IjEiIGZpbGw9IiM4NmMwNmMiLz48cmVjdCB4PSIxIiB5PSI1IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iMyIgeT0iNSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjQiIHk9IjUiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM3OWI2NTciLz48cmVjdCB4PSI2IiB5PSI1IiB3aWR0aD0iMyIgaGVpZ2h0PSIxIiBmaWxsPSIjYTliNTZiIi8+PHJlY3QgeD0iOSIgeT0iNSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2EwZmFlZSIvPjxyZWN0IHg9IjEwIiB5PSI1IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNGRlMmQwIi8+PHJlY3QgeD0iMTEiIHk9IjUiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxODkxODIiLz48cmVjdCB4PSIxMiIgeT0iNSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjEzIiB5PSI1IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iMyIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjQiIHk9IjYiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM3OWI2NTciLz48cmVjdCB4PSI2IiB5PSI2IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjYTliNTZiIi8+PHJlY3QgeD0iOCIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2EwZmFlZSIvPjxyZWN0IHg9IjkiIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM0ZGUyZDAiLz48cmVjdCB4PSIxMCIgeT0iNiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzE4OTE4MiIvPjxyZWN0IHg9IjExIiB5PSI2IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNzliNjU3Ii8+PHJlY3QgeD0iMTIiIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMyYjVlMjMiLz48cmVjdCB4PSIzIiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iNCIgeT0iNyIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iIzc5YjY1NyIvPjxyZWN0IHg9IjYiIHk9IjciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNhOWI1NmIiLz48cmVjdCB4PSI3IiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjYTBmYWVlIi8+PHJlY3QgeD0iOCIgeT0iNyIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzRkZTJkMCIvPjxyZWN0IHg9IjkiIHk9IjciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxODkxODIiLz48cmVjdCB4PSIxMCIgeT0iNyIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iIzc5YjY1NyIvPjxyZWN0IHg9IjEyIiB5PSI3IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iMyIgeT0iOCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjQiIHk9IjgiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM3OWI2NTciLz48cmVjdCB4PSI1IiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjM2E0YTVhIi8+PHJlY3QgeD0iNiIgeT0iOCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iI2EwZmFlZSIvPjxyZWN0IHg9IjciIHk9IjgiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM0ZGUyZDAiLz48cmVjdCB4PSI4IiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMTg5MTgyIi8+PHJlY3QgeD0iOSIgeT0iOCIgd2lkdGg9IjMiIGhlaWdodD0iMSIgZmlsbD0iIzc5YjY1NyIvPjxyZWN0IHg9IjEyIiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iMyIgeT0iOSIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjUiIHk9IjkiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMzYTRhNWEiLz48cmVjdCB4PSI2IiB5PSI5IiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNGRlMmQwIi8+PHJlY3QgeD0iNyIgeT0iOSIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzc5YjY1NyIvPjxyZWN0IHg9IjExIiB5PSI5IiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iMiIgeT0iMTAiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM4NmMwNmMiLz48cmVjdCB4PSI0IiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjUiIHk9IjEwIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjN2E1MjMwIi8+PHJlY3QgeD0iNiIgeT0iMTAiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM0ZTMzMTkiLz48cmVjdCB4PSI3IiB5PSIxMCIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzNhNGE1YSIvPjxyZWN0IHg9IjgiIHk9IjEwIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjNzliNjU3Ii8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iMTIiIHk9IjEwIiB3aWR0aD0iMyIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iMSIgeT0iMTEiIHdpZHRoPSIzIiBoZWlnaHQ9IjEiIGZpbGw9IiM4NmMwNmMiLz48cmVjdCB4PSI0IiB5PSIxMSIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzdhNTIzMCIvPjxyZWN0IHg9IjUiIHk9IjExIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjNGUzMzE5Ii8+PHJlY3QgeD0iNiIgeT0iMTEiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM3OWI2NTciLz48cmVjdCB4PSI3IiB5PSIxMSIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzJiNWUyMyIvPjxyZWN0IHg9IjExIiB5PSIxMSIgd2lkdGg9IjQiIGhlaWdodD0iMSIgZmlsbD0iIzg2YzA2YyIvPjxyZWN0IHg9IjEiIHk9IjEyIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iMyIgeT0iMTIiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMxODkxODIiLz48cmVjdCB4PSI0IiB5PSIxMiIgd2lkdGg9IjEiIGhlaWdodD0iMSIgZmlsbD0iIzg2YzA2YyIvPjxyZWN0IHg9IjYiIHk9IjEyIiB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMmI1ZTIzIi8+PHJlY3QgeD0iOSIgeT0iMTIiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiMyYjVlMjMiLz48cmVjdCB4PSIxMiIgeT0iMTIiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM4NmMwNmMiLz48cmVjdCB4PSIyIiB5PSIxMyIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iIzg2YzA2YyIvPjxyZWN0IHg9IjciIHk9IjEzIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PHJlY3QgeD0iMTIiIHk9IjEzIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjODZjMDZjIi8+PC9zdmc+';

// Replaced by the app when this file is served by it (the
// development route). In the publicly hosted copy the placeholder
// stays, and the token comes from the pasted app link instead.
const BRIDGE_TOKEN = '__MCWSS_TOKEN__';

let extensionURL = '';

const en = {
    'mcwssMinecraft.entry.name': 'Minecraft',
    'mcwssMinecraft.entry.description': 'Draw in Minecraft with a turtle, via the mcwss-microbit app',
    'mcwssMinecraft.init': 'connect to Minecraft and start with app link [LINK]',
    'mcwssMinecraft.forward': 'move forward [STEPS]',
    'mcwssMinecraft.backward': 'move backward [STEPS]',
    'mcwssMinecraft.right': 'turn right [DEGREES] degrees',
    'mcwssMinecraft.left': 'turn left [DEGREES] degrees',
    'mcwssMinecraft.up': 'look up [DEGREES] degrees',
    'mcwssMinecraft.down': 'look down [DEGREES] degrees',
    'mcwssMinecraft.setHeading': 'set heading to [DEGREES] degrees',
    'mcwssMinecraft.setVerticalHeading': 'set vertical heading to [DEGREES] degrees',
    'mcwssMinecraft.turtleSetPos': 'move turtle to x:[X] y:[Y] z:[Z]',
    'mcwssMinecraft.turtleSetPosCoords': 'move turtle to coordinates [COORDS]',
    'mcwssMinecraft.penDown': 'pen down',
    'mcwssMinecraft.penUp': 'pen up',
    'mcwssMinecraft.setPenBlock': 'set pen block to [BLOCK]',
    'mcwssMinecraft.setBlock': 'place a block at x:[X] y:[Y] z:[Z]',
    'mcwssMinecraft.setBlockCoords': 'place a block at coordinates [COORDS]',
    'mcwssMinecraft.mark1': 'set cuboid corner 1 to the turtle',
    'mcwssMinecraft.fillTo': 'fill to corner 2 (the turtle) with [BLOCK]',
    'mcwssMinecraft.setPos': 'move player to x:[X] y:[Y] z:[Z]',
    'mcwssMinecraft.setPosCoords': 'move player to coordinates [COORDS]',
    'mcwssMinecraft.chat': 'send [TEXT] to chat',
    'mcwssMinecraft.wait': 'wait until drawing finishes',
    'mcwssMinecraft.drawSphere': 'draw a sphere of radius [R] at the turtle with [BLOCK]',
    'mcwssMinecraft.drawCircle': 'draw a circle of radius [R] at the turtle with [BLOCK]',
    'mcwssMinecraft.drawLine': 'draw a line from the turtle to x:[X] y:[Y] z:[Z] with [BLOCK]',
    'mcwssMinecraft.drawLineCoords': 'draw a line from the turtle to coordinates [COORDS] with [BLOCK]',
    'mcwssMinecraft.addPoint': 'remember the turtle as a face vertex',
    'mcwssMinecraft.clearPoints': 'clear all remembered vertices',
    'mcwssMinecraft.drawFace': 'draw a face through the remembered vertices with [BLOCK] (fill [FILL])',
    'mcwssMinecraft.drawCostume': 'draw costume as pixel art (width [WIDTH])',
    'mcwssMinecraft.drawImage': 'draw pixel art [IMAGE]',
    'mcwssMinecraft.setPenRandom': 'set pen block to random',
    'mcwssMinecraft.setRate': 'set drawing speed to [RATE] blocks/sec'
};

const ja = {
    'mcwssMinecraft.entry.name': 'マイクラ',
    'mcwssMinecraft.entry.description': 'mcwss-microbit アプリ経由で、タートルグラフィックスでマイクラに描きます',
    'mcwssMinecraft.init': 'アプリのリンク [LINK] でマイクラにつないで開始する',
    'mcwssMinecraft.forward': '前へ [STEPS] 進む',
    'mcwssMinecraft.backward': '後ろへ [STEPS] 進む',
    'mcwssMinecraft.right': '右へ [DEGREES] 度回る',
    'mcwssMinecraft.left': '左へ [DEGREES] 度回る',
    'mcwssMinecraft.up': '上へ [DEGREES] 度向く',
    'mcwssMinecraft.down': '下へ [DEGREES] 度向く',
    'mcwssMinecraft.setHeading': '向きを [DEGREES] 度にする',
    'mcwssMinecraft.setVerticalHeading': '上下の向きを [DEGREES] 度にする',
    'mcwssMinecraft.turtleSetPos': 'タートルを x:[X] y:[Y] z:[Z] へ移動',
    'mcwssMinecraft.turtleSetPosCoords': 'タートルを座標 [COORDS] へ移動',
    'mcwssMinecraft.penDown': 'ペンを下ろす',
    'mcwssMinecraft.penUp': 'ペンを上げる',
    'mcwssMinecraft.setPenBlock': 'ペンのブロックを [BLOCK] にする',
    'mcwssMinecraft.setBlock': 'x:[X] y:[Y] z:[Z] にブロックを置く',
    'mcwssMinecraft.setBlockCoords': '座標 [COORDS] にブロックを置く',
    'mcwssMinecraft.mark1': '直方体の角1をタートルの場所にする',
    'mcwssMinecraft.fillTo': '角2（タートルの場所）まで [BLOCK] で埋める',
    'mcwssMinecraft.setPos': 'プレイヤーを x:[X] y:[Y] z:[Z] へ移動',
    'mcwssMinecraft.setPosCoords': 'プレイヤーを座標 [COORDS] へ移動',
    'mcwssMinecraft.chat': 'チャットに [TEXT] と送る',
    'mcwssMinecraft.wait': '描き終わるまで待つ',
    'mcwssMinecraft.drawSphere': 'タートルの場所に半径 [R] の球を [BLOCK] で描く',
    'mcwssMinecraft.drawCircle': 'タートルの場所に半径 [R] の円を [BLOCK] で描く',
    'mcwssMinecraft.drawLine': 'タートルの場所から x:[X] y:[Y] z:[Z] まで線を [BLOCK] で引く',
    'mcwssMinecraft.drawLineCoords': 'タートルの場所から座標 [COORDS] まで線を [BLOCK] で引く',
    'mcwssMinecraft.addPoint': '頂点をタートルの場所に覚える',
    'mcwssMinecraft.clearPoints': '頂点を全部消す',
    'mcwssMinecraft.drawFace': '覚えた頂点の面を [BLOCK] で描く（塗りつぶし [FILL]）',
    'mcwssMinecraft.drawCostume': 'コスチュームをドット絵で描く（幅 [WIDTH]）',
    'mcwssMinecraft.drawImage': 'ドット絵 [IMAGE] を描く',
    'mcwssMinecraft.setPenRandom': 'ペンのブロックをランダムにする',
    'mcwssMinecraft.setRate': '描く速さを [RATE] ブロック/秒にする'
};

const translations = {en, ja, 'ja-Hira': ja};

const entry = {
    get name() {
        return formatMessage({
            id: 'mcwssMinecraft.entry.name',
            defaultMessage: 'マイクラ',
            description: 'name of the extension'
        });
    },
    extensionId: EXTENSION_ID,
    extensionURL: '',
    collaborator: 'naominix',
    iconURL: EXTENSION_ICON,
    insetIconURL: EXTENSION_ICON,
    get description() {
        return formatMessage({
            id: 'mcwssMinecraft.entry.description',
            defaultMessage: 'mcwss-microbit アプリ経由で、タートルグラフィックスでマイクラに描きます',
            description: 'description of the extension'
        });
    },
    tags: [],
    featured: true,
    disabled: false,
    bluetoothRequired: false,
    internetConnectionRequired: false,
    setFormatMessage: function (formatter) {
        formatMessage = formatter;
    },
    translationMap: translations
};

// The pen block menu. Values are the palette keys the app
// understands; the app owns the mapping to Bedrock block names.
const BLOCK_MENU = [
    ['石', 'stone'],
    ['草ブロック', 'grass'],
    ['土', 'dirt'],
    ['丸石', 'cobblestone'],
    ['木材（オーク）', 'planks'],
    ['木材（マツ）', 'planks_spruce'],
    ['木材（シラカバ）', 'planks_birch'],
    ['木材（ジャングル）', 'planks_jungle'],
    ['木材（アカシア）', 'planks_acacia'],
    ['木材（ダークオーク）', 'planks_dark_oak'],
    ['砂', 'sand'],
    ['砂利', 'gravel'],
    ['ガラス', 'glass'],
    ['ラピスラズリブロック', 'lapis'],
    ['金ブロック', 'gold'],
    ['鉄ブロック', 'iron'],
    ['ダイヤモンドブロック', 'diamond'],
    ['レンガ', 'bricks'],
    ['本棚', 'bookshelf'],
    ['黒曜石', 'obsidian'],
    ['岩盤', 'bedrock'],
    ['グロウストーン', 'glowstone'],
    ['羊毛（白）', 'wool_white'],
    ['羊毛（オレンジ）', 'wool_orange'],
    ['羊毛（マゼンタ）', 'wool_magenta'],
    ['羊毛（空色）', 'wool_light_blue'],
    ['羊毛（黄）', 'wool_yellow'],
    ['羊毛（黄緑）', 'wool_lime'],
    ['羊毛（ピンク）', 'wool_pink'],
    ['羊毛（灰）', 'wool_gray'],
    ['羊毛（薄灰）', 'wool_light_gray'],
    ['羊毛（水色）', 'wool_cyan'],
    ['羊毛（紫）', 'wool_purple'],
    ['羊毛（青）', 'wool_blue'],
    ['羊毛（茶）', 'wool_brown'],
    ['羊毛（緑）', 'wool_green'],
    ['羊毛（赤）', 'wool_red'],
    ['羊毛（黒）', 'wool_black'],
    ['コンクリート（白）', 'concrete_white'],
    ['コンクリート（オレンジ）', 'concrete_orange'],
    ['コンクリート（マゼンタ）', 'concrete_magenta'],
    ['コンクリート（空色）', 'concrete_light_blue'],
    ['コンクリート（黄）', 'concrete_yellow'],
    ['コンクリート（黄緑）', 'concrete_lime'],
    ['コンクリート（ピンク）', 'concrete_pink'],
    ['コンクリート（灰）', 'concrete_gray'],
    ['コンクリート（薄灰）', 'concrete_light_gray'],
    ['コンクリート（水色）', 'concrete_cyan'],
    ['コンクリート（紫）', 'concrete_purple'],
    ['コンクリート（青）', 'concrete_blue'],
    ['コンクリート（茶）', 'concrete_brown'],
    ['コンクリート（緑）', 'concrete_green'],
    ['コンクリート（赤）', 'concrete_red'],
    ['コンクリート（黒）', 'concrete_black']
];

// The app destination, resolved by resolveBridge(): either from
// the link pasted into the start block, or by probing the origin
// this module was loaded from (the app-served case).
let bridge = null;
let appLink = '';

const addressSpaceOf = (base) => {
    try {
        const host = new URL(base).hostname;
        return (host === 'localhost' || host === '127.0.0.1' || host === '::1') ? 'loopback' : 'local';
    } catch (e) {
        return 'local';
    }
};

const fetchToApp = (base, path, init) => fetch(base + path, Object.assign({}, init, {
    targetAddressSpace: addressSpaceOf(base)
}));

/**
 * Resolve where the app is. A pasted app link wins outright.
 * Otherwise probe the load origin's state endpoint: the app
 * answers it, a public hosting origin does not.
 */
const resolveBridge = async () => {
    if (bridge) {
        return bridge;
    }
    if (appLink) {
        const url = new URL(appLink);
        bridge = {base: url.origin, token: url.searchParams.get('token') || ''};
        return bridge;
    }
    const origins = [];
    for (const candidate of [extensionURL, import.meta.url]) {
        try {
            const url = new URL(candidate);
            if ((url.protocol === 'http:' || url.protocol === 'https:') && !origins.includes(url.origin)) {
                origins.push(url.origin);
            }
        } catch (e) {
            // not a usable URL; skip it
        }
    }
    for (const origin of origins) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3000);
            const headers = {};
            // The placeholder literal is spelled in two parts so
            // the app's serve-time substitution (which replaces
            // the literal everywhere) cannot rewrite this check.
            if (BRIDGE_TOKEN && BRIDGE_TOKEN !== '__MCWSS' + '_TOKEN__') {
                headers['X-API-Token'] = BRIDGE_TOKEN;
            }
            const response = await fetchToApp(origin, '/api/scratch/state', {headers, signal: controller.signal});
            clearTimeout(timer);
            if (response.ok) {
                const data = await response.json();
                if (data && typeof data.gameConnected === 'boolean') {
                    bridge = {base: origin, token: headers['X-API-Token'] || ''};
                    return bridge;
                }
            }
        } catch (e) {
            // not the app; try the next origin
        }
    }
    throw new Error('mcwss-microbit: app not found. Paste the app link (shown in the app Web UI) into the start block.');
};

/**
 * Send one op to the app. A failure (app not running, game not
 * connected, queue full) is logged and rethrown so the block
 * visibly fails instead of pretending to succeed.
 */
const sendOp = async (op, args) => {
    const isWait = op === 'wait';
    const target = await resolveBridge();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), isWait ? 300000 : 15000);
    try {
        const headers = {'Content-Type': 'application/json'};
        if (target.token) {
            headers['X-API-Token'] = target.token;
        }
        const response = await fetchToApp(target.base, '/api/scratch/command', {
            method: 'POST',
            headers,
            body: JSON.stringify({v: API_VERSION, op, args: args || {}}),
            signal: controller.signal
        });
        if (!response.ok) {
            let detail = `HTTP ${response.status}`;
            try {
                const data = await response.json();
                if (data && data.error) detail += ` (${data.error})`;
            } catch (e) {
                // keep the status-only detail
            }
            throw new Error(`mcwss-microbit: ${op} failed: ${detail}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`[mcwssMinecraft] ${op} failed`, error);
        throw error;
    } finally {
        clearTimeout(timer);
    }
};

const num = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) {
        throw new Error(`mcwss-microbit: not a number: ${value}`);
    }
    return n;
};

// Coordinates copied from Minecraft arrive as one space-separated
// string ("123 64 -456"), sometimes as a /tp command with yaw and
// pitch appended. Extract the numbers and take the first three as
// x y z, floored to block coordinates. Relative coordinates (~ ^)
// have no meaning here, so reject them instead of silently
// treating them as absolute.
const parseCoords = value => {
    const text = String(value);
    if (/[~^]/.test(text)) {
        throw new Error(`mcwss-microbit: relative coordinates are not supported: ${value}`);
    }
    const found = text.match(/-?\d+(?:\.\d+)?/g);
    if (!found || found.length < 3) {
        throw new Error(`mcwss-microbit: coordinates need x y z: ${value}`);
    }
    const [x, y, z] = found.slice(0, 3).map(n => Math.floor(Number(n)));
    return {x, y, z};
};

// Pixel art palette: the 16 wool colours the app's drawImage op
// maps palette indices 0-f to (pixelArtWoolKeys in the app's
// pixelart.go). Keep the order in sync with that table; the RGB
// values here are only for nearest-colour matching.
const WOOL_RGB = [
    [233, 236, 236], // 0 white
    [240, 118, 19], // 1 orange
    [189, 68, 179], // 2 magenta
    [58, 175, 217], // 3 light blue
    [248, 198, 39], // 4 yellow
    [112, 185, 25], // 5 lime
    [237, 141, 172], // 6 pink
    [62, 68, 71], // 7 gray
    [142, 142, 134], // 8 light gray
    [21, 137, 145], // 9 cyan
    [121, 42, 172], // a purple
    [53, 57, 157], // b blue
    [114, 71, 40], // c brown
    [84, 109, 27], // d green
    [161, 39, 34], // e red
    [20, 21, 25] // f black
];
const PIXEL_CHARS = '0123456789abcdef';
const PIXEL_MAX = 64;

const makeCanvas = (width, height) => {
    if (typeof document === 'undefined' || !document.createElement) {
        throw new Error('mcwss-microbit: costume drawing needs a browser canvas');
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
};

// Read the executing sprite's current costume, trim transparent
// margins, shrink to the requested width (in blocks) and quantise
// to the wool palette. Returns the image string the app's
// stuff.drawImage op expects: rows of palette characters with
// '.' for transparent. Verified on device (2026-12-31): the
// renderer's skin image (_svgImage for vector costumes, _image
// for bitmap) is readable from extension code.
const costumeToImageRows = (runtime, util, requestedWidth) => {
    const target = util && util.target;
    if (!target || !target.getCostumes) {
        throw new Error('mcwss-microbit: costume block needs a sprite');
    }
    const costume = target.getCostumes()[target.currentCostume];
    const skins = runtime && runtime.renderer && runtime.renderer._allSkins;
    const skin = skins && costume ? skins[costume.skinId] : null;
    const drawable = skin && (skin._svgImage || skin._image || skin._canvas);
    if (!drawable) {
        throw new Error('mcwss-microbit: could not read the costume image');
    }
    const natW = drawable.naturalWidth || drawable.width;
    const natH = drawable.naturalHeight || drawable.height;
    if (!natW || !natH) {
        throw new Error('mcwss-microbit: costume image has no size');
    }
    // Analyse at a capped size to find the opaque bounding box.
    const cap = 1024;
    const aScale = Math.min(1, cap / Math.max(natW, natH));
    const aW = Math.max(1, Math.round(natW * aScale));
    const aH = Math.max(1, Math.round(natH * aScale));
    const aCanvas = makeCanvas(aW, aH);
    const aCtx = aCanvas.getContext('2d');
    aCtx.drawImage(drawable, 0, 0, aW, aH);
    const aData = aCtx.getImageData(0, 0, aW, aH).data;
    let minX = aW, minY = aH, maxX = -1, maxY = -1;
    for (let y = 0; y < aH; y++) {
        for (let x = 0; x < aW; x++) {
            if (aData[(y * aW + x) * 4 + 3] > 10) {
                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX < 0) {
        throw new Error('mcwss-microbit: costume is fully transparent');
    }
    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;
    let width = Math.round(requestedWidth);
    if (!Number.isFinite(width)) width = 16;
    width = Math.min(PIXEL_MAX, Math.max(1, width));
    let height = Math.max(1, Math.round(boxH * width / boxW));
    if (height > PIXEL_MAX) {
        height = PIXEL_MAX;
        width = Math.max(1, Math.round(boxW * height / boxH));
    }
    // Draw the trimmed region from the natural-size image.
    const canvas = makeCanvas(width, height);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(drawable,
        minX / aScale, minY / aScale, boxW / aScale, boxH / aScale,
        0, 0, width, height);
    const data = ctx.getImageData(0, 0, width, height).data;
    const rows = [];
    for (let y = 0; y < height; y++) {
        let row = '';
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            if (data[i + 3] < 128) {
                row += '.';
                continue;
            }
            let best = 0;
            let bestDist = Infinity;
            for (let c = 0; c < WOOL_RGB.length; c++) {
                const dr = data[i] - WOOL_RGB[c][0];
                const dg = data[i + 1] - WOOL_RGB[c][1];
                const db = data[i + 2] - WOOL_RGB[c][2];
                const dist = dr * dr + dg * dg + db * db;
                if (dist < bestDist) {
                    bestDist = dist;
                    best = c;
                }
            }
            row += PIXEL_CHARS[best];
        }
        rows.push(row);
    }
    return rows.join('\n');
};

class McwssMinecraftBlocks {
    constructor(runtime) {
        this.runtime = runtime;
    }

    static set formatMessage(formatter) {
        formatMessage = formatter;
    }

    static get EXTENSION_NAME() {
        return translate('entry.name', 'マイクラ');
    }

    static get EXTENSION_ID() {
        return EXTENSION_ID;
    }

    static get extensionURL() {
        return extensionURL;
    }

    static set extensionURL(url) {
        extensionURL = url;
    }

    getInfo() {
        const number = (defaultValue) => ({type: 'number', defaultValue});
        const posArgs = () => ({
            X: number(0),
            Y: number(1),
            Z: number(0)
        });
        const blockArg = () => ({
            type: 'string',
            menu: 'blockMenu',
            defaultValue: 'stone'
        });
        const coordsArg = () => ({
            type: 'string',
            defaultValue: '0 1 0'
        });
        return {
            id: EXTENSION_ID,
            name: translate('entry.name', 'マイクラ'),
            menuIconURI: EXTENSION_ICON,
            blockIconURI: EXTENSION_ICON,
            blocks: [
                {
                    opcode: 'init',
                    blockType: 'command',
                    text: translate('init', 'アプリのリンク [LINK] でマイクラにつないで開始する'),
                    arguments: {LINK: {type: 'string', defaultValue: ''}}
                },
                {
                    opcode: 'forward',
                    blockType: 'command',
                    text: translate('forward', '前へ [STEPS] 進む'),
                    arguments: {STEPS: number(10)}
                },
                {
                    opcode: 'backward',
                    blockType: 'command',
                    text: translate('backward', '後ろへ [STEPS] 進む'),
                    arguments: {STEPS: number(10)}
                },
                {
                    opcode: 'right',
                    blockType: 'command',
                    text: translate('right', '右へ [DEGREES] 度回る'),
                    arguments: {DEGREES: number(90)}
                },
                {
                    opcode: 'left',
                    blockType: 'command',
                    text: translate('left', '左へ [DEGREES] 度回る'),
                    arguments: {DEGREES: number(90)}
                },
                {
                    opcode: 'up',
                    blockType: 'command',
                    text: translate('up', '上へ [DEGREES] 度向く'),
                    arguments: {DEGREES: number(45)}
                },
                {
                    opcode: 'down',
                    blockType: 'command',
                    text: translate('down', '下へ [DEGREES] 度向く'),
                    arguments: {DEGREES: number(45)}
                },
                {
                    opcode: 'setHeading',
                    blockType: 'command',
                    text: translate('setHeading', '向きを [DEGREES] 度にする'),
                    arguments: {DEGREES: number(0)}
                },
                {
                    opcode: 'setVerticalHeading',
                    blockType: 'command',
                    text: translate('setVerticalHeading', '上下の向きを [DEGREES] 度にする'),
                    arguments: {DEGREES: number(0)}
                },
                {
                    opcode: 'turtleSetPos',
                    blockType: 'command',
                    text: translate('turtleSetPos', 'タートルを x:[X] y:[Y] z:[Z] へ移動'),
                    arguments: posArgs()
                },
                {
                    opcode: 'turtleSetPosCoords',
                    blockType: 'command',
                    text: translate('turtleSetPosCoords', 'タートルを座標 [COORDS] へ移動'),
                    arguments: {COORDS: coordsArg()}
                },
                {
                    opcode: 'penDown',
                    blockType: 'command',
                    text: translate('penDown', 'ペンを下ろす'),
                    arguments: {}
                },
                {
                    opcode: 'penUp',
                    blockType: 'command',
                    text: translate('penUp', 'ペンを上げる'),
                    arguments: {}
                },
                {
                    opcode: 'setPenBlock',
                    blockType: 'command',
                    text: translate('setPenBlock', 'ペンのブロックを [BLOCK] にする'),
                    arguments: {BLOCK: blockArg()}
                },
                {
                    opcode: 'setBlock',
                    blockType: 'command',
                    text: translate('setBlock', 'x:[X] y:[Y] z:[Z] にブロックを置く'),
                    arguments: posArgs()
                },
                {
                    opcode: 'setBlockCoords',
                    blockType: 'command',
                    text: translate('setBlockCoords', '座標 [COORDS] にブロックを置く'),
                    arguments: {COORDS: coordsArg()}
                },
                {
                    opcode: 'mark1',
                    blockType: 'command',
                    text: translate('mark1', '直方体の角1をタートルの場所にする'),
                    arguments: {}
                },
                {
                    opcode: 'fillTo',
                    blockType: 'command',
                    text: translate('fillTo', '角2（タートルの場所）まで [BLOCK] で埋める'),
                    arguments: {BLOCK: blockArg()}
                },
                {
                    opcode: 'setPos',
                    blockType: 'command',
                    text: translate('setPos', 'プレイヤーを x:[X] y:[Y] z:[Z] へ移動'),
                    arguments: posArgs()
                },
                {
                    opcode: 'setPosCoords',
                    blockType: 'command',
                    text: translate('setPosCoords', 'プレイヤーを座標 [COORDS] へ移動'),
                    arguments: {COORDS: coordsArg()}
                },
                {
                    opcode: 'chat',
                    blockType: 'command',
                    text: translate('chat', 'チャットに [TEXT] と送る'),
                    arguments: {TEXT: {type: 'string', defaultValue: 'こんにちは！'}}
                },
                {
                    opcode: 'wait',
                    blockType: 'command',
                    text: translate('wait', '描き終わるまで待つ'),
                    arguments: {}
                },
                {
                    opcode: 'drawSphere',
                    blockType: 'command',
                    text: translate('drawSphere', 'タートルの場所に半径 [R] の球を [BLOCK] で描く'),
                    arguments: {R: number(5), BLOCK: blockArg()}
                },
                {
                    opcode: 'drawCircle',
                    blockType: 'command',
                    text: translate('drawCircle', 'タートルの場所に半径 [R] の円を [BLOCK] で描く'),
                    arguments: {R: number(5), BLOCK: blockArg()}
                },
                {
                    opcode: 'drawLine',
                    blockType: 'command',
                    text: translate('drawLine', 'タートルの場所から x:[X] y:[Y] z:[Z] まで線を [BLOCK] で引く'),
                    arguments: Object.assign(posArgs(), {BLOCK: blockArg()})
                },
                {
                    opcode: 'drawLineCoords',
                    blockType: 'command',
                    text: translate('drawLineCoords', 'タートルの場所から座標 [COORDS] まで線を [BLOCK] で引く'),
                    arguments: {COORDS: coordsArg(), BLOCK: blockArg()}
                },
                {
                    opcode: 'addPoint',
                    blockType: 'command',
                    text: translate('addPoint', '頂点をタートルの場所に覚える'),
                    arguments: {}
                },
                {
                    opcode: 'clearPoints',
                    blockType: 'command',
                    text: translate('clearPoints', '頂点を全部消す'),
                    arguments: {}
                },
                {
                    opcode: 'drawFace',
                    blockType: 'command',
                    text: translate('drawFace', '覚えた頂点の面を [BLOCK] で描く（塗りつぶし [FILL]）'),
                    arguments: {
                        BLOCK: blockArg(),
                        FILL: {type: 'string', menu: 'fillMenu', defaultValue: 'yes'}
                    }
                },
                {
                    opcode: 'drawCostume',
                    blockType: 'command',
                    text: translate('drawCostume', 'コスチュームをドット絵で描く（幅 [WIDTH]）'),
                    arguments: {WIDTH: number(16)}
                },
                {
                    opcode: 'drawImage',
                    blockType: 'command',
                    text: translate('drawImage', 'ドット絵 [IMAGE] を描く'),
                    arguments: {
                        IMAGE: {type: 'string', defaultValue: '.e.e./eeeee/eeeee/.eee./..e..'}
                    }
                },
                {
                    opcode: 'setPenRandom',
                    blockType: 'command',
                    text: translate('setPenRandom', 'ペンのブロックをランダムにする'),
                    arguments: {}
                },
                {
                    opcode: 'setRate',
                    blockType: 'command',
                    text: translate('setRate', '描く速さを [RATE] ブロック/秒にする'),
                    arguments: {RATE: number(240)}
                }
            ],
            menus: {
                blockMenu: {
                    acceptReporters: false,
                    items: BLOCK_MENU.map(([text, value]) => ({text, value}))
                },
                fillMenu: {
                    acceptReporters: false,
                    items: [
                        {text: 'する', value: 'yes'},
                        {text: 'しない', value: 'no'}
                    ]
                }
            }
        };
    }

    init(args) {
        // The link field holds the app link from the Web UI
        // (origin plus token). An empty link re-resolves from
        // the load origin, for the app-served case.
        appLink = String((args && args.LINK) || '').trim();
        bridge = null;
        return sendOp('init');
    }

    forward(args) {
        return sendOp('turtle.forward', {steps: num(args.STEPS)});
    }

    backward(args) {
        return sendOp('turtle.backward', {steps: num(args.STEPS)});
    }

    right(args) {
        return sendOp('turtle.right', {degrees: num(args.DEGREES)});
    }

    left(args) {
        return sendOp('turtle.left', {degrees: num(args.DEGREES)});
    }

    up(args) {
        return sendOp('turtle.up', {degrees: num(args.DEGREES)});
    }

    down(args) {
        return sendOp('turtle.down', {degrees: num(args.DEGREES)});
    }

    setHeading(args) {
        return sendOp('turtle.setHeading', {degrees: num(args.DEGREES)});
    }

    setVerticalHeading(args) {
        return sendOp('turtle.setVerticalHeading', {degrees: num(args.DEGREES)});
    }

    turtleSetPos(args) {
        return sendOp('turtle.setPos', {x: num(args.X), y: num(args.Y), z: num(args.Z)});
    }

    turtleSetPosCoords(args) {
        return sendOp('turtle.setPos', parseCoords(args.COORDS));
    }

    penDown() {
        return sendOp('turtle.penDown');
    }

    penUp() {
        return sendOp('turtle.penUp');
    }

    setPenBlock(args) {
        return sendOp('turtle.setPenBlock', {block: String(args.BLOCK)});
    }

    setBlock(args) {
        return sendOp('setBlock', {x: num(args.X), y: num(args.Y), z: num(args.Z)});
    }

    setBlockCoords(args) {
        return sendOp('setBlock', parseCoords(args.COORDS));
    }

    mark1() {
        return sendOp('setBlocks.mark1');
    }

    fillTo(args) {
        return sendOp('setBlocks.fillTo', {block: String(args.BLOCK)});
    }

    setPos(args) {
        return sendOp('setPos', {x: num(args.X), y: num(args.Y), z: num(args.Z)});
    }

    setPosCoords(args) {
        return sendOp('setPos', parseCoords(args.COORDS));
    }

    chat(args) {
        return sendOp('chat', {text: String(args.TEXT)});
    }

    wait() {
        return sendOp('wait');
    }

    drawSphere(args) {
        return sendOp('stuff.drawSphere', {r: num(args.R), block: String(args.BLOCK)});
    }

    drawCircle(args) {
        return sendOp('stuff.drawCircle', {r: num(args.R), block: String(args.BLOCK)});
    }

    drawLine(args) {
        return sendOp('stuff.drawLine', {x: num(args.X), y: num(args.Y), z: num(args.Z), block: String(args.BLOCK)});
    }

    drawLineCoords(args) {
        return sendOp('stuff.drawLine', Object.assign(parseCoords(args.COORDS), {block: String(args.BLOCK)}));
    }

    addPoint() {
        return sendOp('stuff.addPoint');
    }

    clearPoints() {
        return sendOp('stuff.clearPoints');
    }

    drawFace(args) {
        return sendOp('stuff.drawFace', {block: String(args.BLOCK), filled: String(args.FILL)});
    }

    drawCostume(args, util) {
        const image = costumeToImageRows(this.runtime, util, num(args.WIDTH));
        return sendOp('stuff.drawImage', {image});
    }

    drawImage(args) {
        return sendOp('stuff.drawImage', {image: String(args.IMAGE)});
    }

    setPenRandom() {
        return sendOp('turtle.setPenRandom');
    }

    setRate(args) {
        return sendOp('turtle.setRate', {rate: num(args.RATE)});
    }
}

export {entry, McwssMinecraftBlocks as blockClass};
