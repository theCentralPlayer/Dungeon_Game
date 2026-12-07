
const ctx = document.getElementById('c').getContext('2d');

ctx.font = '16px monospace';

const W = 80;
const H = 40;
const T = 16;

let map, rooms, player;

function generate() {
    map = Array.from({ length: H }, () => Array(W).fill('#'));
    rooms = [];

    for (let i = 0; i < 40; i++) {
        const w = 4 + Math.floor(Math.random() * 7);
        const h = 3 + Math.floor(Math.random() * 5);

        const x = 1 + Math.floor(Math.random() * (W - w - 2));
        const y = 1 + Math.floor(Math.random() * (H - h - 2));

        const r = { x, y, w, h };

        if (rooms.some(o =>
            x < o.x + o.w + 1 &&
            x + w + 1 > o.x &&
            y < o.y + o.h + 1 &&
            y + h + 1 > o.y
        )) continue;

        carve(r);

        if (rooms.length) {
            tunnel(center(rooms[rooms.length - 1]), center(r));
        }

        rooms.push(r);
    }

    const c = center(rooms[0]);
    player = { x: c.x, y: c.y };
}

const center = r => ({
    x: r.x + (r.w >> 1),
    y: r.y + (r.h >> 1)
});

function carve(r) {
    for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
            map[y][x] = '.';
        }
    }
}

function tunnel(a, b) {
    let { x, y } = a;

    while (x !== b.x) {
        map[y][x] = '.';
        x += Math.sign(b.x - x);
    }

    while (y !== b.y) {
        map[y][x] = '.';
        y += Math.sign(b.y - y);
    }

    map[y][x] = '.';
}

function draw() {
    ctx.clearRect(0, 0, W * T, H * T);

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            ctx.fillStyle = map[y][x] === '#' ? '#444' : '#888';
            ctx.fillText(map[y][x], x * T, y * T + T - 3);
        }
    }

    ctx.fillStyle = 'yellow';
    ctx.fillText('@', player.x * T, player.y * T + T - 3);
}

const keys = {
    w: [0, -1],
    s: [0, 1],
    a: [-1, 0],
    d: [1, 0],

    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0]
};

document.addEventListener('keydown', e => {
    const d = keys[e.key];

    if (!d) return;

    const nx = player.x + d[0];
    const ny = player.y + d[1];

    if (
        nx >= 0 && nx < W &&
        ny >= 0 && ny < H &&
        map[ny][nx] !== '#'
    ) {
        player.x = nx;
        player.y = ny;
    }

    draw();
});

generate();
draw();
