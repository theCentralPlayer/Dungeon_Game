
const W = 80, H = 40, T = 16;

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

canvas.width = W * T;
canvas.height = H * T;

let map, rooms, player, enemies, treasures;
let gameOver = false;
let turns = 0;

ctx.font = '16px monospace';

const keys = {
    w: [0, -1], s: [0, 1],
    a: [-1, 0], d: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0]
};

// GENERATE DUNGEON
function generate() {
    map = Array.from({ length: H }, () => Array(W).fill('#'));
    rooms = [];
    enemies = [];
    treasures = [];
    turns = 0;
    gameOver = false;

    for (let i = 0; i < 100; i++) {
        const w = 4 + Math.floor(Math.random() * 8);
        const h = 3 + Math.floor(Math.random() * 6);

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

    if (!rooms.length) {
        const r = { x: 2, y: 2, w: 6, h: 6 };
        carve(r);
        rooms.push(r);
    }

    spawnPlayer();
    placeFeatures();
    draw();
}

// ROOM CENTER
function center(r) {
    return {
        x: r.x + (r.w >> 1),
        y: r.y + (r.h >> 1)
    };
}

// CARVE ROOM
function carve(r) {
    for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
            map[y][x] = '.';
        }
    }
}

// CONNECT ROOMS
function tunnel(a, b) {
    let { x, y } = a;

    if (Math.random() < 0.5) {
        while (x !== b.x) {
            map[y][x] = '.';
            x += Math.sign(b.x - x);
        }

        while (y !== b.y) {
            map[y][x] = '.';
            y += Math.sign(b.y - y);
        }
    } else {
        while (y !== b.y) {
            map[y][x] = '.';
            y += Math.sign(b.y - y);
        }

        while (x !== b.x) {
            map[y][x] = '.';
            x += Math.sign(b.x - x);
        }
    }

    map[y][x] = '.';
}

// PLAYER
function spawnPlayer() {
    const start = center(rooms[0]);

    player = {
        x: start.x,
        y: start.y,
        hp: 100,
        gold: 0
    };
}

// FEATURES
function placeFeatures() {
    for (let i = 1; i < rooms.length; i++) {
        const pos = center(rooms[i]);

        if (Math.random() < 0.35) {
            treasures.push({
                x: pos.x,
                y: pos.y,
                symbol: '$'
            });
        } else if (Math.random() < 0.4) {
            enemies.push({
                x: pos.x,
                y: pos.y,
                hp: 30,
                symbol: 'e'
            });
        }
    }
}

// PLAYER MOVEMENT
function movePlayer(dx, dy) {
    if (gameOver) return;

    const nx = player.x + dx;
    const ny = player.y + dy;

    if (
        nx < 0 || nx >= W ||
        ny < 0 || ny >= H ||
        map[ny][nx] === '#'
    ) return;

    const enemy = enemies.find(e => e.x === nx && e.y === ny);

    if (enemy) {
        enemy.hp -= 10;

        if (enemy.hp <= 0) {
            enemies = enemies.filter(e => e !== enemy);
        }

        player.hp -= 5;
        turns++;
        checkGameOver();
        draw();
        return;
    }

    player.x = nx;
    player.y = ny;

    // COLLECT TREASURE
    const treasure = treasures.find(t => t.x === nx && t.y === ny);

    if (treasure) {
        player.gold += 10;
        treasures = treasures.filter(t => t !== treasure);
    }

    turns++;
    checkGameOver();
    draw();
}

// GAME OVER
function checkGameOver() {
    if (player.hp <= 0) {
        gameOver = true;
    }
}

// RENDER
function draw() {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            ctx.fillStyle = map[y][x] === '#' ? '#555' : '#bbb';
            ctx.fillText(map[y][x], x * T, y * T + T - 3);
        }
    }

    treasures.forEach(t => {
        ctx.fillStyle = '#ffd700';
        ctx.fillText(t.symbol, t.x * T, t.y * T + T - 3);
    });

    enemies.forEach(e => {
        ctx.fillStyle = '#ff4444';
        ctx.fillText(e.symbol, e.x * T, e.y * T + T - 3);
    });

    ctx.fillStyle = '#00ffff';
    ctx.fillText('@', player.x * T, player.y * T + T - 3);

    drawHUD();

    if (gameOver) {
        ctx.fillStyle = 'red';
        ctx.font = '32px monospace';
        ctx.fillText('GAME OVER', 500, 300);
        ctx.font = '16px monospace';
    }
}

// HUD
function drawHUD() {
    ctx.fillStyle = '#00ff99';
    ctx.font = '13px monospace';

    ctx.fillText(`HP: ${player.hp}`, 5, 12);
    ctx.fillText(`GOLD: ${player.gold}`, 100, 12);
    ctx.fillText(`TURNS: ${turns}`, 220, 12);

    ctx.font = '16px monospace';
}

// INPUT
document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'r') {
        generate();
        return;
    }

    const d = keys[e.key];

    if (!d) return;

    e.preventDefault();
    movePlayer(d[0], d[1]);
});

generate();
