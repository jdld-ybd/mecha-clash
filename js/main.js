// ==================== 配置常量 ====================
const CONFIG = {
    WIDTH: 960,
    HEIGHT: 540,
    GRAVITY: 0.6,
    FRICTION: 0.85,
    GROUND_Y: 480,
    MECHA: {
        MOVE_SPEED: 5,
        DEFEND_MOVE_SPEED: 2,
        JUMP_FORCE: -14,
        MAX_HP: 100,
        MAX_ENERGY: 50
    },
    COMBAT: {
        ATTACK_DAMAGE: 15,
        DEFENSE_REDUCTION: 0.7,
        ATTACK_COOLDOWN: 500,
        DEFENSE_ENERGY_COST: 0.15,
        ENERGY_REGEN: 0.1,
        ATTACK_RANGE: 70
    },
    PARTICLES: {
        MAX_COUNT: 100
    },
    TERRAIN: {
        BASE_HEIGHT: 480,
        PLATFORM_COUNT: { min: 3, max: 6 },
        PLATFORM_WIDTH: { min: 80, max: 200 },
        HEIGHT_VARIATION: 100
    },
    ITEMS: {
        SPAWN_INTERVAL: 8000,
        MAX_ITEMS: 3
    }
};

const GAME_STATE = {
    MENU: 'menu',
    DIFFICULTY_SELECT: 'difficulty_select',
    BATTLE: 'battle',
    GAME_OVER: 'game_over'
};

const DIFFICULTY = {
    EASY: {
        name: '简单',
        attackDamage: 8,
        attackCooldown: 800,
        aggressiveness: 0.2,
        defenseChance: 0.2,
        aiMaxHp: 60
    },
    NORMAL: {
        name: '普通',
        attackDamage: 15,
        attackCooldown: 500,
        aggressiveness: 0.5,
        defenseChance: 0.4,
        aiMaxHp: 100
    },
    HARD: {
        name: '困难',
        attackDamage: 22,
        attackCooldown: 300,
        aggressiveness: 0.9,
        defenseChance: 0.8,
        aiMaxHp: 150
    }
};

const KEYS = {
    LEFT: 'KeyA',
    RIGHT: 'KeyD',
    JUMP: 'Space',
    ATTACK: 'KeyJ',
    DEFEND: 'KeyK',
    START: 'Enter',
    PAUSE: 'Escape'
};

const COLORS = {
    DARK_GRAY: '#1a1a2e',
    INDUSTRIAL_BLUE: '#16213e',
    ENERGY_ORANGE: '#e94560',
    METAL_SILVER: '#a2a2a2',
    SCREEN_GREEN: '#0f3460',
    LASER_RED: '#ff0044',
    ENERGY_BLUE: '#00d4ff',
    EXPLOSION_YELLOW: '#ffd700',
    SHIELD_PURPLE: '#9b59b6',
    BLUE_MECHA: '#1e3a5f',
    BLUE_ACCENT: '#00d4ff',
    RED_MECHA: '#5f1e1e',
    RED_ACCENT: '#ff0044'
};

// ==================== 输入管理器 ====================
class InputManager {
    constructor(canvas) {
        this.keys = {};
        this.prevKeys = {};
        this.justPressed = {};
        this.justReleased = {};
        
        this.mouseButtons = {};
        this.prevMouseButtons = {};
        this.mouseJustPressed = {};
        this.mouseJustReleased = {};
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.lastClickX = 0;
        this.lastClickY = 0;
        this.mouseClicked = false;
        
        this.mobileButtons = {
            left: false,
            right: false,
            jump: false,
            attack: false,
            defend: false
        };
        
        this.mobileJustPressed = {
            left: false,
            right: false,
            jump: false,
            attack: false,
            defend: false
        };
        
        this.mobilePrevButtons = { ...this.mobileButtons };
        
        this.isMobile = this.detectMobile();
        
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        if (canvas) {
            canvas.addEventListener('mousedown', (e) => {
                this.mouseButtons[e.button] = true;
                const rect = canvas.getBoundingClientRect();
                this.lastClickX = e.clientX - rect.left;
                this.lastClickY = e.clientY - rect.top;
                this.mouseClicked = true;
                e.preventDefault();
            });
            
            canvas.addEventListener('mouseup', (e) => {
                this.mouseButtons[e.button] = false;
                e.preventDefault();
            });
            
            canvas.addEventListener('mousemove', (e) => {
                const rect = canvas.getBoundingClientRect();
                this.mouseX = e.clientX - rect.left;
                this.mouseY = e.clientY - rect.top;
            });
            
            canvas.addEventListener('contextmenu', (e) => {
                e.preventDefault();
            });
        }
        
        this.setupMobileControls();
    }
    
    detectMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               (navigator.maxTouchPoints && navigator.maxTouchPoints > 2) ||
               window.innerWidth < 1024;
    }
    
    setupMobileControls() {
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnJump = document.getElementById('btn-jump');
        const btnAttack = document.getElementById('btn-attack');
        const btnDefend = document.getElementById('btn-defend');
        
        if (!btnLeft || !btnRight || !btnJump || !btnAttack || !btnDefend) return;
        
        const handleTouchStart = (btn, buttonName) => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.mobileButtons[buttonName] = true;
                btn.classList.add('active');
            });
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.mobileButtons[buttonName] = false;
                btn.classList.remove('active');
            });
            
            btn.addEventListener('touchcancel', (e) => {
                this.mobileButtons[buttonName] = false;
                btn.classList.remove('active');
            });
        };
        
        handleTouchStart(btnLeft, 'left');
        handleTouchStart(btnRight, 'right');
        handleTouchStart(btnJump, 'jump');
        handleTouchStart(btnAttack, 'attack');
        handleTouchStart(btnDefend, 'defend');
    }
    
    update() {
        for (let key in this.keys) {
            this.justPressed[key] = this.keys[key] && !this.prevKeys[key];
            this.justReleased[key] = !this.keys[key] && this.prevKeys[key];
        }
        this.prevKeys = { ...this.keys };
        
        for (let btn in this.mouseButtons) {
            this.mouseJustPressed[btn] = this.mouseButtons[btn] && !this.prevMouseButtons[btn];
            this.mouseJustReleased[btn] = !this.mouseButtons[btn] && this.prevMouseButtons[btn];
        }
        this.prevMouseButtons = { ...this.mouseButtons };
        
        for (let btn in this.mobileButtons) {
            this.mobileJustPressed[btn] = this.mobileButtons[btn] && !this.mobilePrevButtons[btn];
        }
        this.mobilePrevButtons = { ...this.mobileButtons };
        
        this.mouseClicked = false;
    }
    
    isKeyDown(key) {
        return this.keys[key] === true;
    }
    
    isKeyPressed(key) {
        return this.justPressed[key] === true;
    }
    
    isMouseButtonDown(button) {
        return this.mouseButtons[button] === true;
    }
    
    isMouseButtonPressed(button) {
        return this.mouseJustPressed[button] === true;
    }
    
    isMobileButtonDown(button) {
        return this.mobileButtons[button] === true;
    }
    
    isMobileButtonPressed(button) {
        return this.mobileJustPressed[button] === true;
    }
    
    getLastClick() {
        return { x: this.lastClickX, y: this.lastClickY, clicked: this.mouseClicked };
    }
}

// ==================== 粒子系统 ====================
class Particle {
    constructor(x, y, vx, vy, color, size, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.active = true;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2;
        this.life--;
        if (this.life <= 0) {
            this.active = false;
        }
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        ctx.globalAlpha = 1;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }
    
    emit(type, x, y) {
        const colors = {
            hit: [COLORS.ENERGY_ORANGE, COLORS.EXPLOSION_YELLOW],
            spark: [COLORS.ENERGY_BLUE, COLORS.METAL_SILVER],
            shield: [COLORS.SHIELD_PURPLE, '#c39bd3']
        };
        
        const typeConfig = {
            hit: { count: 12, speed: 8, size: 6, life: 30 },
            spark: { count: 6, speed: 5, size: 4, life: 20 },
            shield: { count: 8, speed: 3, size: 5, life: 25 }
        };
        
        const config = typeConfig[type] || typeConfig.spark;
        const colorPalette = colors[type] || colors.spark;
        
        for (let i = 0; i < config.count; i++) {
            if (this.particles.length < CONFIG.PARTICLES.MAX_COUNT) {
                const angle = (Math.PI * 2 / config.count) * i + Math.random() * 0.5;
                const speed = config.speed * (0.5 + Math.random() * 0.5);
                const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
                this.particles.push(new Particle(
                    x, y,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed - 2,
                    color,
                    config.size,
                    config.life
                ));
            }
        }
    }
    
    update() {
        this.particles = this.particles.filter(p => {
            p.update();
            return p.active;
        });
    }
    
    render(ctx) {
        this.particles.forEach(p => p.render(ctx));
    }
}

// ==================== 音频管理器 ====================
class AudioManager {
    constructor() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) {
            this.ctx = null;
        }
    }
    
    playSound(type) {
        if (!this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        switch(type) {
            case 'hit':
                osc.type = 'square';
                osc.frequency.setValueAtTime(150, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
                break;
            case 'attack':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(200, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
                break;
            case 'defend':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(400, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
                break;
            case 'victory':
                osc.type = 'square';
                const notes = [523, 659, 784, 1047];
                notes.forEach((freq, i) => {
                    setTimeout(() => {
                        const o = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        o.connect(g);
                        g.connect(this.ctx.destination);
                        o.type = 'square';
                        o.frequency.value = freq;
                        g.gain.setValueAtTime(0.2, this.ctx.currentTime);
                        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
                        o.start();
                        o.stop(this.ctx.currentTime + 0.2);
                    }, i * 150);
                });
                return;
        }
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }
}

// ==================== 地形系统 ====================
class Terrain {
    constructor() {
        this.platforms = [];
        this.generateTerrain();
    }
    
    generateTerrain() {
        this.platforms = [];
        
        const platformCount = Math.floor(Math.random() * 
            (CONFIG.TERRAIN.PLATFORM_COUNT.max - CONFIG.TERRAIN.PLATFORM_COUNT.min + 1)) 
            + CONFIG.TERRAIN.PLATFORM_COUNT.min;
        
        const usedPositions = [];
        
        for (let i = 0; i < platformCount; i++) {
            let x, width, y, attempts = 0;
            
            do {
                width = Math.floor(Math.random() * 
                    (CONFIG.TERRAIN.PLATFORM_WIDTH.max - CONFIG.TERRAIN.PLATFORM_WIDTH.min + 1)) 
                    + CONFIG.TERRAIN.PLATFORM_WIDTH.min;
                x = Math.floor(Math.random() * (CONFIG.WIDTH - width - 100)) + 50;
                y = CONFIG.TERRAIN.BASE_HEIGHT - Math.floor(Math.random() * CONFIG.TERRAIN.HEIGHT_VARIATION) - 50;
                attempts++;
            } while (this.checkOverlap(x, width, y, usedPositions) && attempts < 50);
            
            usedPositions.push({ x, y, width, height: 20 });
            
            this.platforms.push({
                x: x,
                y: y,
                width: width,
                height: 20
            });
        }
    }
    
    checkOverlap(x, width, y, positions) {
        const margin = 40;
        for (let pos of positions) {
            const overlapX = !(x + width + margin < pos.x || x > pos.x + pos.width + margin);
            const overlapY = !(y + 20 + margin < pos.y || y > pos.y + 20 + margin);
            if (overlapX && overlapY) {
                return true;
            }
        }
        return false;
    }
    
    render(ctx) {
        ctx.fillStyle = '#2d2d2d';
        ctx.fillRect(0, CONFIG.TERRAIN.BASE_HEIGHT, CONFIG.WIDTH, CONFIG.HEIGHT - CONFIG.TERRAIN.BASE_HEIGHT);
        
        for (let platform of this.platforms) {
            ctx.fillStyle = '#3d3d3d';
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            ctx.fillStyle = '#4a4a4a';
            ctx.fillRect(platform.x, platform.y, platform.width, 4);
            
            ctx.fillStyle = '#555';
            for (let i = 0; i < platform.width; i += 20) {
                ctx.fillRect(platform.x + i, platform.y + 8, 8, 4);
            }
        }
    }
    
    checkCollision(entity) {
        const entityBottom = entity.y + entity.height;
        const entityTop = entity.y;
        const entityLeft = entity.x;
        const entityRight = entity.x + entity.width;
        const prevEntityBottom = entityBottom - entity.velocityY;
        const prevEntityTop = entityTop - entity.velocityY;
        
        if (entityRight > 0 && entityLeft < CONFIG.WIDTH) {
            for (let platform of this.platforms) {
                const platformTop = platform.y;
                const platformBottom = platform.y + platform.height;
                const platformLeft = platform.x;
                const platformRight = platform.x + platform.width;
                
                if (entityRight > platformLeft && entityLeft < platformRight) {
                    if (entity.velocityY > 0) {
                        if (prevEntityBottom <= platformTop && entityBottom >= platformTop) {
                            const overlapLeft = Math.max(entityLeft, platformLeft);
                            const overlapRight = Math.min(entityRight, platformRight);
                            const overlapWidth = overlapRight - overlapLeft;
                            
                            if (overlapWidth > entity.width * 0.3) {
                                entity.y = platformTop - entity.height;
                                entity.velocityY = 0;
                                entity.isGrounded = true;
                                return true;
                            }
                        }
                    } else if (entity.velocityY < 0) {
                        if (prevEntityTop >= platformBottom && entityTop <= platformBottom) {
                            entity.y = platformBottom;
                            entity.velocityY = 0;
                            return true;
                        }
                    }
                }
            }
            
            if (entityBottom >= CONFIG.TERRAIN.BASE_HEIGHT && entity.velocityY > 0) {
                if (prevEntityBottom <= CONFIG.TERRAIN.BASE_HEIGHT) {
                    entity.y = CONFIG.TERRAIN.BASE_HEIGHT - entity.height;
                    entity.velocityY = 0;
                    entity.isGrounded = true;
                    return true;
                }
            }
        }
        
        return false;
    }
}

// ==================== 道具系统 ====================
const ITEM_TYPES = {
    HEALTH: {
        name: '生命',
        color: '#2ecc71',
        symbol: '+',
        type: 'buff',
        effect: (mecha) => {
            mecha.hp = Math.min(mecha.maxHp, mecha.hp + 30);
            return true;
        }
    },
    ENERGY: {
        name: '能量',
        color: '#3498db',
        symbol: '⚡',
        type: 'buff',
        effect: (mecha) => {
            mecha.energy = Math.min(mecha.maxEnergy, mecha.energy + 25);
            return true;
        }
    },
    ATTACK: {
        name: '力量',
        color: '#e74c3c',
        symbol: '⚔',
        type: 'buff',
        effect: (mecha) => {
            mecha.attackBoost = 10;
            mecha.attackBoostTimer = 15000;
            return true;
        }
    },
    KNIFE: {
        name: '刀',
        color: '#f39c12',
        symbol: '🔪',
        type: 'weapon',
        weaponType: 'knife',
        damageBonus: 3,
        effect: (mecha) => {
            mecha.weapon = 'knife';
            mecha.weaponTimer = 20000;
            return true;
        }
    },
    PISTOL: {
        name: '手枪',
        color: '#9b59b6',
        symbol: '🔫',
        type: 'weapon',
        weaponType: 'pistol',
        damageBonus: 0,
        effect: (mecha) => {
            mecha.weapon = 'pistol';
            mecha.weaponTimer = 20000;
            return true;
        }
    }
};

class Item {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.type = type;
        this.bobOffset = 0;
        this.bobDirection = 1;
        this.collected = false;
        this.sparkleTimer = 0;
    }
    
    update(deltaTime) {
        this.bobOffset += 0.1 * this.bobDirection;
        if (this.bobOffset > 5 || this.bobOffset < -5) {
            this.bobDirection *= -1;
        }
        
        this.sparkleTimer += deltaTime;
        if (this.sparkleTimer > 200) {
            this.sparkleTimer = 0;
        }
    }
    
    render(ctx) {
        if (this.collected) return;
        
        const renderY = this.y + this.bobOffset;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.ellipse(this.x + this.width / 2, this.y + this.height + 5, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = this.type.color;
        ctx.fillRect(this.x, renderY, this.width, this.height);
        
        ctx.fillStyle = '#fff';
        ctx.fillRect(this.x + 2, renderY + 2, this.width - 4, this.height - 4);
        
        ctx.fillStyle = this.type.color;
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.type.symbol, this.x + this.width / 2, renderY + this.height / 2);
        
        if (this.sparkleTimer < 100) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.fillRect(this.x - 5, renderY - 5, 8, 8);
        }
    }
    
    checkCollision(mecha) {
        return mecha.x < this.x + this.width &&
               mecha.x + mecha.width > this.x &&
               mecha.y < this.y + this.height &&
               mecha.y + mecha.height > this.y;
    }
}

class ItemManager {
    constructor(terrain) {
        this.items = [];
        this.terrain = terrain;
        this.spawnTimer = 0;
        this.spawnInterval = CONFIG.ITEMS.SPAWN_INTERVAL;
    }
    
    update(deltaTime) {
        this.spawnTimer += deltaTime;
        
        if (this.spawnTimer >= this.spawnInterval && this.items.length < CONFIG.ITEMS.MAX_ITEMS) {
            this.spawnItem();
            this.spawnTimer = 0;
        }
        
        for (let item of this.items) {
            item.update(deltaTime);
        }
        
        this.items = this.items.filter(item => !item.collected);
    }
    
    spawnItem() {
        const types = [ITEM_TYPES.HEALTH, ITEM_TYPES.ENERGY, ITEM_TYPES.ATTACK, ITEM_TYPES.KNIFE, ITEM_TYPES.PISTOL];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let x, y;
        const usePlatform = Math.random() > 0.5 && this.terrain.platforms.length > 0;
        
        if (usePlatform) {
            const platform = this.terrain.platforms[Math.floor(Math.random() * this.terrain.platforms.length)];
            x = platform.x + platform.width / 2 - 15;
            y = platform.y - 35;
        } else {
            x = Math.random() * (CONFIG.WIDTH - 200) + 100;
            y = CONFIG.TERRAIN.BASE_HEIGHT - 35;
        }
        
        this.items.push(new Item(x, y, type));
    }
    
    checkCollisions(mecha) {
        for (let item of this.items) {
            if (!item.collected && item.checkCollision(mecha)) {
                if (item.type.effect(mecha)) {
                    item.collected = true;
                    return item.type;
                }
            }
        }
        return null;
    }
    
    render(ctx) {
        for (let item of this.items) {
            item.render(ctx);
        }
    }
    
    reset() {
        this.items = [];
        this.spawnTimer = 0;
    }
}

// ==================== 子弹系统 ====================
class Bullet {
    constructor(x, y, direction, damage, ownerIsPlayer) {
        this.x = x;
        this.y = y;
        this.width = 12;
        this.height = 8;
        this.velocityX = direction * 12;
        this.damage = damage;
        this.ownerIsPlayer = ownerIsPlayer;
        this.active = true;
        this.flashTimer = 0;
    }

    update() {
        this.x += this.velocityX;
        this.flashTimer++;
        if (this.x < -50 || this.x > CONFIG.WIDTH + 50) {
            this.active = false;
        }
    }

    render(ctx) {
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y);
        gradient.addColorStop(0, '#ff0');
        gradient.addColorStop(1, '#f00');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        if (this.flashTimer % 3 < 2) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(this.x + 2, this.y + 1, this.width - 4, this.height - 2);
        }
    }
}

class BulletManager {
    constructor() {
        this.bullets = [];
    }

    update() {
        this.bullets.forEach(bullet => bullet.update());
        this.bullets = this.bullets.filter(bullet => bullet.active);
    }

    fire(mecha, damage) {
        const bulletX = mecha.facingDirection > 0 
            ? mecha.x + mecha.width 
            : mecha.x - 12;
        const bulletY = mecha.y + mecha.height / 2 - 4;
        this.bullets.push(new Bullet(bulletX, bulletY, mecha.facingDirection, damage, mecha.isPlayer));
    }

    checkCollisions(player, aiMecha, particleSystem, audioManager) {
        const result = { playerHit: false, aiHit: false };

        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            
            if (bullet.ownerIsPlayer && this.checkAABB(bullet, aiMecha)) {
                let damage = bullet.damage;
                if (aiMecha.isDefending) {
                    damage = Math.floor(damage * (1 - CONFIG.COMBAT.DEFENSE_REDUCTION));
                    particleSystem.emit('shield', aiMecha.x + aiMecha.width / 2, aiMecha.y + aiMecha.height / 2);
                    audioManager.playSound('defend');
                } else {
                    particleSystem.emit('hit', aiMecha.x + aiMecha.width / 2, aiMecha.y + aiMecha.height / 2);
                    audioManager.playSound('hit');
                }
                aiMecha.takeDamage(damage);
                bullet.active = false;
                result.aiHit = true;
            } else if (!bullet.ownerIsPlayer && this.checkAABB(bullet, player)) {
                let damage = bullet.damage;
                if (player.isDefending) {
                    damage = Math.floor(damage * (1 - CONFIG.COMBAT.DEFENSE_REDUCTION));
                    particleSystem.emit('shield', player.x + player.width / 2, player.y + player.height / 2);
                    audioManager.playSound('defend');
                } else {
                    particleSystem.emit('hit', player.x + player.width / 2, player.y + player.height / 2);
                    audioManager.playSound('hit');
                }
                player.takeDamage(damage);
                bullet.active = false;
                result.playerHit = true;
            }
        }
        return result;
    }

    checkAABB(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }

    render(ctx) {
        this.bullets.forEach(bullet => bullet.render(ctx));
    }

    reset() {
        this.bullets = [];
    }
}

// ==================== 机甲类 ====================
class Mecha {
    constructor(x, y, color, accentColor, isPlayer, maxHp = CONFIG.MECHA.MAX_HP, attackCooldown = CONFIG.COMBAT.ATTACK_COOLDOWN) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 70;
        this.velocityX = 0;
        this.velocityY = 0;

        this.hp = maxHp;
        this.maxHp = maxHp;
        this.energy = CONFIG.MECHA.MAX_ENERGY;
        this.maxEnergy = CONFIG.MECHA.MAX_ENERGY;

        this.isDefending = false;
        this.isGrounded = true;
        this.isAttacking = false;
        this.facingDirection = isPlayer ? 1 : -1;

        this.attackCooldown = 0;
        this.attackCooldownTime = attackCooldown;
        this.hurtFlash = 0;
        this.animFrame = 0;
        this.animTimer = 0;

        this.attackBoost = 0;
        this.attackBoostTimer = 0;

        this.weapon = null;
        this.weaponTimer = 0;

        this.color = color;
        this.accentColor = accentColor;
        this.isPlayer = isPlayer;
    }
    
    moveLeft() {
        const speed = this.isDefending ? CONFIG.MECHA.DEFEND_MOVE_SPEED : CONFIG.MECHA.MOVE_SPEED;
        this.velocityX = -speed;
        this.facingDirection = -1;
    }
    
    moveRight() {
        const speed = this.isDefending ? CONFIG.MECHA.DEFEND_MOVE_SPEED : CONFIG.MECHA.MOVE_SPEED;
        this.velocityX = speed;
        this.facingDirection = 1;
    }
    
    jump() {
        if (this.isGrounded) {
            this.velocityY = CONFIG.MECHA.JUMP_FORCE;
            this.isGrounded = false;
        }
    }
    
    attack() {
        if (this.attackCooldown <= 0 && !this.isAttacking) {
            this.isAttacking = true;
            this.attackCooldown = this.attackCooldownTime;
            return true;
        }
        return false;
    }
    
    defend(active) {
        if (active && this.energy > 0) {
            this.isDefending = true;
        } else {
            this.isDefending = false;
        }
    }
    
    takeDamage(amount) {
        if (this.isDefending) {
            amount = amount * (1 - CONFIG.COMBAT.DEFENSE_REDUCTION);
        }
        this.hp -= amount;
        this.hurtFlash = 15;
        if (this.hp < 0) this.hp = 0;
        return this.hp <= 0;
    }
    
    update(deltaTime) {
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        if (this.isAttacking && this.attackCooldown < this.attackCooldownTime - 150) {
            this.isAttacking = false;
        }
        
        if (!this.isDefending && this.energy < this.maxEnergy) {
            this.energy += CONFIG.COMBAT.ENERGY_REGEN;
            if (this.energy > this.maxEnergy) this.energy = this.maxEnergy;
        }
        
        if (this.isDefending) {
            this.energy -= CONFIG.COMBAT.DEFENSE_ENERGY_COST;
            if (this.energy < 0) {
                this.energy = 0;
                this.isDefending = false;
            }
        }
        
        if (this.attackBoostTimer > 0) {
            this.attackBoostTimer -= deltaTime;
            if (this.attackBoostTimer <= 0) {
                this.attackBoost = 0;
            }
        }
        
        if (this.weapon && this.weaponTimer > 0) {
            this.weaponTimer -= deltaTime;
            if (this.weaponTimer <= 0) {
                this.weapon = null;
            }
        }
        
        this.velocityX *= CONFIG.FRICTION;
        this.velocityY += CONFIG.GRAVITY;
        
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        this.isGrounded = false;
        if (this.y + this.height >= CONFIG.GROUND_Y) {
            this.y = CONFIG.GROUND_Y - this.height;
            this.velocityY = 0;
            this.isGrounded = true;
        }
        
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > CONFIG.WIDTH) this.x = CONFIG.WIDTH - this.width;
        
        if (this.hurtFlash > 0) this.hurtFlash--;
        
        this.animTimer++;
        if (this.animTimer > 8) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }
    
    getAttackHitbox() {
        if (!this.isAttacking) return null;
        return {
            x: this.facingDirection > 0 ? this.x + this.width : this.x - CONFIG.COMBAT.ATTACK_RANGE,
            y: this.y + 10,
            width: CONFIG.COMBAT.ATTACK_RANGE,
            height: this.height - 20
        };
    }
    
    render(ctx) {
        ctx.save();
        
        const centerX = this.x + this.width / 2;
        const bobOffset = Math.sin(this.animTimer * 0.3) * 2;
        
        if (this.facingDirection < 0) {
            ctx.translate(centerX, 0);
            ctx.scale(-1, 1);
            ctx.translate(-centerX, 0);
        }
        
        if (this.hurtFlash > 0 && Math.floor(this.hurtFlash / 3) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        if (this.attackBoost > 0) {
            ctx.fillStyle = '#e74c3c';
            ctx.globalAlpha = 0.2 + Math.sin(Date.now() * 0.01) * 0.1;
            ctx.beginPath();
            ctx.arc(centerX, this.y + this.height / 2, 45, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        
        if (this.isDefending) {
            ctx.fillStyle = COLORS.SHIELD_PURPLE;
            ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.01) * 0.1;
            ctx.beginPath();
            ctx.arc(centerX, this.y + this.height / 2, 50, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 5, this.y + 15 + bobOffset, 40, 40);
        
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(this.x + 10, this.y + bobOffset, 30, 20);
        ctx.fillRect(this.x + 18, this.y + 5 + bobOffset, 14, 10);
        
        const legOffset = Math.abs(this.velocityX) > 0.5 ? Math.sin(this.animTimer * 0.5) * 5 : 0;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 8, this.y + 55 + bobOffset, 14, 15 + legOffset);
        ctx.fillRect(this.x + 28, this.y + 55 + bobOffset, 14, 15 - legOffset);
        
        if (this.isAttacking) {
            ctx.fillStyle = this.accentColor;
            ctx.fillRect(this.x + 45, this.y + 20 + bobOffset, 25, 15);
            ctx.fillStyle = COLORS.EXPLOSION_YELLOW;
            ctx.fillRect(this.x + 65, this.y + 18 + bobOffset, 20, 20);
        } else {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x + 42, this.y + 25 + bobOffset, 12, 25);
        }
        
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(this.x + 2, this.y + 25 + bobOffset, 10, 20);
        
        ctx.fillStyle = COLORS.METAL_SILVER;
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(this.x + 12 + i * 10, this.y + 35 + bobOffset, 6, 6);
        }
        
        if (this.weapon) {
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            if (this.weapon === 'knife') {
                ctx.fillText('🔪', this.x + 52, this.y + 32 + bobOffset);
            } else if (this.weapon === 'pistol') {
                ctx.fillText('🔫', this.x + 52, this.y + 32 + bobOffset);
            }
            
            if (this.weaponTimer > 0) {
                const timerWidth = 40;
                const timerHeight = 4;
                const timerX = this.x + 5;
                const timerY = this.y + bobOffset - 8;
                const timePercent = this.weaponTimer / 20000;
                
                ctx.fillStyle = '#000';
                ctx.fillRect(timerX - 1, timerY - 1, timerWidth + 2, timerHeight + 2);
                ctx.fillStyle = timePercent > 0.5 ? '#2ecc71' : timePercent > 0.25 ? '#f1c40f' : '#e74c3c';
                ctx.fillRect(timerX, timerY, timerWidth * timePercent, timerHeight);
            }
        }
        
        ctx.restore();
    }
}

// ==================== AI控制器 ====================
class AIController {
    constructor(mecha, player, difficulty = DIFFICULTY.NORMAL) {
        this.mecha = mecha;
        this.player = player;
        this.difficulty = difficulty;
        this.decisionTimer = 0;
        this.shouldDefend = false;
        this.aggressiveness = difficulty.aggressiveness;
        this.decisionInterval = 100;
        this.terrain = null;
        this.itemManager = null;
        this.bulletManager = null;
        
        this.targetItem = null;
        this.targetLockTimer = 0;
        this.targetLockDuration = 800;
    }
    
    setTerrainAndItems(terrain, itemManager) {
        this.terrain = terrain;
        this.itemManager = itemManager;
    }
    
    setBulletManager(bulletManager) {
        this.bulletManager = bulletManager;
    }
    
    update(deltaTime) {
        this.decisionTimer += deltaTime;
        
        if (this.targetLockTimer > 0) {
            this.targetLockTimer -= deltaTime;
        }
        
        if (this.decisionTimer > this.decisionInterval) {
            this.decisionTimer = 0;
            this.decideAction();
        }
    }
    
    findNearestItem(type) {
        if (!this.itemManager) return null;
        
        let nearest = null;
        let nearestDist = Infinity;
        
        for (let item of this.itemManager.items) {
            if (item.collected) continue;
            if (type && item.type !== type) continue;
            
            const dist = Math.abs(item.x - this.mecha.x);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = item;
            }
        }
        
        return nearest;
    }
    
    shouldSeekItem() {
        if (!this.itemManager) return false;
        const healthRatio = this.mecha.hp / this.mecha.maxHp;
        const energyRatio = this.mecha.energy / this.mecha.maxEnergy;
        
        if (healthRatio < 0.4) {
            const healthItem = this.findNearestItem(ITEM_TYPES.HEALTH);
            return healthItem ? healthItem : null;
        }
        
        if (energyRatio < 0.3) {
            const energyItem = this.findNearestItem(ITEM_TYPES.ENERGY);
            return energyItem ? energyItem : null;
        }
        
        if (this.randomChance(0.3)) {
            return this.findNearestItem(null);
        }
        
        return null;
    }
    
    findPlatformAbove() {
        if (!this.terrain) return null;
        
        let bestPlatform = null;
        let minYDist = Infinity;
        
        for (let platform of this.terrain.platforms) {
            const onPlatformX = this.mecha.x + this.mecha.width > platform.x && 
                               this.mecha.x < platform.x + platform.width;
            const platformAbove = platform.y < this.mecha.y - 30 && 
                                platform.y > this.mecha.y - 150;
            
            if (onPlatformX && platformAbove) {
                const yDist = this.mecha.y - platform.y;
                if (yDist < minYDist) {
                    minYDist = yDist;
                    bestPlatform = platform;
                }
            }
        }
        
        return bestPlatform;
    }
    
    getCurrentPlatform() {
        if (!this.terrain) return null;
        
        for (let platform of this.terrain.platforms) {
            const onPlatformX = this.mecha.x + this.mecha.width > platform.x && 
                               this.mecha.x < platform.x + platform.width;
            const onPlatformY = Math.abs(this.mecha.y + this.mecha.height - platform.y) < 10;
            
            if (onPlatformX && onPlatformY && this.mecha.isGrounded) {
                return platform;
            }
        }
        
        return null;
    }
    
    shouldJumpDown() {
        const currentPlatform = this.getCurrentPlatform();
        if (!currentPlatform) return false;
        
        const distX = this.player.x - this.mecha.x;
        const absDistX = Math.abs(distX);
        
        if (absDistX > 200) return false;
        
        if (this.player.y > this.mecha.y + 30) {
            const edgeBuffer = 30;
            const isNearLeftEdge = this.mecha.x < currentPlatform.x + edgeBuffer;
            const isNearRightEdge = this.mecha.x + this.mecha.width > currentPlatform.x + currentPlatform.width - edgeBuffer;
            
            const playerToLeft = distX < 0 && isNearLeftEdge;
            const playerToRight = distX > 0 && isNearRightEdge;
            
            if (playerToLeft || playerToRight) {
                return true;
            }
        }
        
        return false;
    }
    
    shouldJumpForPlayer() {
        const distX = this.player.x - this.mecha.x;
        const absDistX = Math.abs(distX);
        
        if (absDistX > 150) return false;
        
        if (this.player.y < this.mecha.y - 40) {
            const platform = this.findPlatformAbove();
            if (platform) {
                const platformCenterX = platform.x + platform.width / 2;
                if (Math.abs(platformCenterX - this.player.x) < 100) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    decideAction() {
        const distX = this.player.x - this.mecha.x;
        const absDistX = Math.abs(distX);
        const healthRatio = this.mecha.hp / this.mecha.maxHp;
        const isLowHealth = healthRatio < 0.3;
        const preferredDistance = isLowHealth ? 80 : 50;
        const attackRange = CONFIG.COMBAT.ATTACK_RANGE + 80;
        
        this.mecha.defend(false);
        
        if (this.targetLockTimer <= 0 || !this.targetItem || this.targetItem.collected) {
            this.targetItem = this.shouldSeekItem();
            if (this.targetItem) {
                this.targetLockTimer = this.targetLockDuration;
            }
        }
        
        if (this.targetItem && !this.targetItem.collected) {
            const itemDistX = this.targetItem.x - this.mecha.x;
            const absItemDistX = Math.abs(itemDistX);
            
            if (absItemDistX > 20) {
                if (itemDistX > 0) {
                    this.mecha.moveRight();
                } else {
                    this.mecha.moveLeft();
                }
                
                if (this.targetItem.y < this.mecha.y - 30 && this.mecha.isGrounded) {
                    this.mecha.jump();
                }
                return;
            } else {
                this.targetItem = null;
                this.targetLockTimer = 0;
            }
        }
        
        if (distX > 0) {
            this.mecha.facingDirection = 1;
        } else {
            this.mecha.facingDirection = -1;
        }
        
        if (this.mecha.weapon === 'pistol') {
            const pistolRange = 300;
            if (absDistX < pistolRange) {
                if (this.randomChance(this.aggressiveness)) {
                    if (this.mecha.attackCooldown <= 0) {
                        let damage = this.difficulty.attackDamage;
                        damage += this.mecha.attackBoost;
                        this.bulletManager.fire(this.mecha, damage);
                        this.mecha.attackCooldown = this.mecha.attackCooldownTime;
                        this.mecha.isAttacking = true;
                        return;
                    }
                }
            }
        } else {
            if (absDistX < attackRange) {
                if (this.randomChance(this.aggressiveness)) {
                    if (this.mecha.attack()) {
                        return;
                    }
                }
            }
        }
        
        if (!this.mecha.isAttacking) {
            if (this.player.isAttacking && absDistX < attackRange && this.randomChance(this.difficulty.defenseChance)) {
                this.mecha.defend(true);
            }
            
            if (this.shouldJumpDown() && this.mecha.isGrounded) {
                if (distX > 0) {
                    this.mecha.moveRight();
                } else {
                    this.mecha.moveLeft();
                }
                this.mecha.jump();
                return;
            }
            
            let effectivePreferredDistance = this.mecha.weapon === 'pistol' ? 150 : preferredDistance;
            if (absDistX > effectivePreferredDistance + 20) {
                if (distX > 0) {
                    this.mecha.moveRight();
                } else {
                    this.mecha.moveLeft();
                }
                
                if ((this.shouldJumpForPlayer() || this.randomChance(0.25)) && this.mecha.isGrounded) {
                    this.mecha.jump();
                }
            }
        }
    }
    
    randomChance(probability) {
        return Math.random() < probability;
    }
}

// ==================== UI管理器 ====================
class UIManager {
    constructor() {
        this.titleAlpha = 0;
        this.titleDirection = 1;
        this.selectedDifficulty = 1;
    }
    
    renderHealthBar(ctx, mecha, x, y, isPlayer) {
        const width = 200;
        const height = 25;
        
        ctx.fillStyle = '#000';
        ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
        
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x, y, width, height);
        
        const hpPercent = mecha.hp / mecha.maxHp;
        let hpColor = '#2ecc71';
        if (hpPercent < 0.3) hpColor = COLORS.ENERGY_ORANGE;
        if (hpPercent < 0.15) hpColor = COLORS.LASER_RED;
        
        ctx.fillStyle = hpColor;
        ctx.fillRect(x, y, width * hpPercent, height);
        
        ctx.strokeStyle = COLORS.METAL_SILVER;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
        
        ctx.fillStyle = '#fff';
        ctx.font = '14px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(isPlayer ? '玩家' : 'AI', x, y - 5);
        
        ctx.textAlign = 'right';
        ctx.fillText(Math.ceil(mecha.hp) + '/' + mecha.maxHp, x + width, y - 5);
    }
    
    renderEnergyBar(ctx, mecha, x, y) {
        const width = 200;
        const height = 15;
        
        ctx.fillStyle = '#000';
        ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
        
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x, y, width, height);
        
        const energyPercent = mecha.energy / mecha.maxEnergy;
        const gradient = ctx.createLinearGradient(x, y, x + width, y);
        gradient.addColorStop(0, COLORS.ENERGY_BLUE);
        gradient.addColorStop(1, COLORS.SHIELD_PURPLE);
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, width * energyPercent, height);
        
        ctx.strokeStyle = COLORS.METAL_SILVER;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
        
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        for (let i = 0; i < width; i += 4) {
            ctx.fillRect(x + i, y, 2, height);
        }
    }
    
    renderMenu(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        
        ctx.fillStyle = COLORS.ENERGY_BLUE;
        ctx.font = 'bold 60px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('MECHA CLASH', CONFIG.WIDTH / 2, 150);
        
        ctx.fillStyle = COLORS.ENERGY_ORANGE;
        ctx.font = '30px Courier New';
        ctx.fillText('像素机甲战争', CONFIG.WIDTH / 2, 200);
        
        this.titleAlpha += 0.03 * this.titleDirection;
        if (this.titleAlpha > 1) this.titleDirection = -1;
        if (this.titleAlpha < 0.3) this.titleDirection = 1;
        ctx.globalAlpha = this.titleAlpha;
        ctx.fillStyle = '#fff';
        ctx.font = '24px Courier New';
        
        if (this.isMobile) {
            ctx.fillText('点击屏幕开始游戏', CONFIG.WIDTH / 2, 350);
        } else {
            ctx.fillText('按 Enter 开始游戏', CONFIG.WIDTH / 2, 350);
        }
        ctx.globalAlpha = 1;
        
        ctx.fillStyle = COLORS.METAL_SILVER;
        ctx.font = '16px Courier New';
        
        if (this.isMobile) {
            ctx.fillText('操作说明:', CONFIG.WIDTH / 2, 420);
            ctx.fillText('◀ ▶ - 移动  ▲ - 跳跃', CONFIG.WIDTH / 2, 450);
            ctx.fillText('⚔ - 攻击  🛡 - 防御', CONFIG.WIDTH / 2, 480);
        } else {
            ctx.fillText('操作说明:', CONFIG.WIDTH / 2, 420);
            ctx.fillText('A/D - 移动  空格 - 跳跃', CONFIG.WIDTH / 2, 450);
            ctx.fillText('左键 - 攻击  右键 - 防御', CONFIG.WIDTH / 2, 480);
        }
    }
    
    renderDifficultySelect(ctx, selectedIndex) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        
        ctx.fillStyle = COLORS.ENERGY_BLUE;
        ctx.font = 'bold 48px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('选择难度', CONFIG.WIDTH / 2, 150);
        
        const difficulties = [DIFFICULTY.EASY, DIFFICULTY.NORMAL, DIFFICULTY.HARD];
        const colors = ['#2ecc71', '#f1c40f', '#e74c3c'];
        
        for (let i = 0; i < difficulties.length; i++) {
            const y = 250 + i * 80;
            const isSelected = i === selectedIndex;
            
            ctx.fillStyle = isSelected ? colors[i] : '#333';
            ctx.fillRect(CONFIG.WIDTH / 2 - 180, y - 30, 360, 50);
            
            ctx.strokeStyle = isSelected ? '#fff' : '#666';
            ctx.lineWidth = isSelected ? 3 : 1;
            ctx.strokeRect(CONFIG.WIDTH / 2 - 180, y - 30, 360, 50);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 28px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText(difficulties[i].name, CONFIG.WIDTH / 2, y + 5);
        }
        
        ctx.fillStyle = COLORS.METAL_SILVER;
        ctx.font = '16px Courier New';
        
        if (this.isMobile) {
            ctx.fillText('◀ ▶ 切换难度', CONFIG.WIDTH / 2, 480);
            ctx.fillText('点击 ⚔ 或 ▲ 确认', CONFIG.WIDTH / 2, 510);
        } else {
            ctx.fillText('A/D 或 上下箭头 切换', CONFIG.WIDTH / 2, 480);
            ctx.fillText('按 Enter 确认', CONFIG.WIDTH / 2, 510);
        }
    }
    
    renderGameOver(ctx, winner) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        
        const winnerText = winner === 'player' ? '玩家胜利!' : 'AI胜利!';
        const winnerColor = winner === 'player' ? COLORS.ENERGY_BLUE : COLORS.ENERGY_ORANGE;
        
        ctx.fillStyle = winnerColor;
        ctx.font = 'bold 50px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(winnerText, CONFIG.WIDTH / 2, 220);
        
        this.titleAlpha += 0.03 * this.titleDirection;
        if (this.titleAlpha > 1) this.titleDirection = -1;
        if (this.titleAlpha < 0.3) this.titleDirection = 1;
        ctx.globalAlpha = this.titleAlpha;
        ctx.fillStyle = '#fff';
        ctx.font = '24px Courier New';
        
        if (this.isMobile) {
            ctx.fillText('点击 ⚔ 或 ▲ 返回', CONFIG.WIDTH / 2, 320);
        } else {
            ctx.fillText('按 Enter 再来一局', CONFIG.WIDTH / 2, 320);
        }
        ctx.globalAlpha = 1;
    }
}

// ==================== 游戏引擎 ====================
class GameEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;
        
        this.input = new InputManager(canvas);
        this.particles = new ParticleSystem();
        this.audio = new AudioManager();
        this.ui = new UIManager();
        this.isMobile = this.input.isMobile;
        this.ui.isMobile = this.isMobile;
        
        this.state = GAME_STATE.MENU;
        this.winner = null;
        this.currentDifficulty = DIFFICULTY.NORMAL;
        this.selectedDifficultyIndex = 1;
        
        this.initGame();
        this.lastTime = 0;
        this.gameLoop = this.gameLoop.bind(this);
        requestAnimationFrame(this.gameLoop);
    }
    
    initGame() {
        this.terrain = new Terrain();
        this.itemManager = new ItemManager(this.terrain);
        this.bulletManager = new BulletManager();
        
        this.player = new Mecha(150, CONFIG.GROUND_Y - 70, COLORS.BLUE_MECHA, COLORS.BLUE_ACCENT, true);
        this.aiMecha = new Mecha(
            CONFIG.WIDTH - 200, 
            CONFIG.GROUND_Y - 70, 
            COLORS.RED_MECHA, 
            COLORS.RED_ACCENT, 
            false,
            this.currentDifficulty.aiMaxHp,
            this.currentDifficulty.attackCooldown
        );
        this.aiController = new AIController(this.aiMecha, this.player, this.currentDifficulty);
        this.aiController.setTerrainAndItems(this.terrain, this.itemManager);
        this.aiController.setBulletManager(this.bulletManager);
        this.winner = null;
    }
    
    startGame() {
        this.initGame();
        this.state = GAME_STATE.BATTLE;
        try { this.audio.ctx.resume(); } catch(e) {}
    }
    
    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.input.update();
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame(this.gameLoop);
    }
    
    update(deltaTime) {
        if (this.state === GAME_STATE.MENU) {
            if (this.input.isKeyPressed(KEYS.START)) {
                this.state = GAME_STATE.DIFFICULTY_SELECT;
            }
            if (this.input.mouseClicked && this.isMobile) {
                this.state = GAME_STATE.DIFFICULTY_SELECT;
            }
            return;
        }
        
        if (this.state === GAME_STATE.DIFFICULTY_SELECT) {
            if (this.input.isKeyPressed(KEYS.LEFT) || this.input.isKeyPressed('ArrowUp') || this.input.isMobileButtonPressed('left')) {
                this.selectedDifficultyIndex = Math.max(0, this.selectedDifficultyIndex - 1);
            }
            if (this.input.isKeyPressed(KEYS.RIGHT) || this.input.isKeyPressed('ArrowDown') || this.input.isMobileButtonPressed('right')) {
                this.selectedDifficultyIndex = Math.min(2, this.selectedDifficultyIndex + 1);
            }
            if (this.input.isKeyPressed(KEYS.START) || this.input.isMobileButtonPressed('attack') || this.input.isMobileButtonPressed('jump')) {
                const difficulties = [DIFFICULTY.EASY, DIFFICULTY.NORMAL, DIFFICULTY.HARD];
                this.currentDifficulty = difficulties[this.selectedDifficultyIndex];
                this.startGame();
            }
            return;
        }
        
        if (this.state === GAME_STATE.GAME_OVER) {
            if (this.input.isKeyPressed(KEYS.START) || this.input.isMobileButtonPressed('attack') || this.input.isMobileButtonPressed('jump')) {
                this.state = GAME_STATE.DIFFICULTY_SELECT;
            }
            return;
        }
        
        if (this.input.isKeyDown(KEYS.LEFT) || this.input.isMobileButtonDown('left')) {
            this.player.moveLeft();
        }
        if (this.input.isKeyDown(KEYS.RIGHT) || this.input.isMobileButtonDown('right')) {
            this.player.moveRight();
        }
        if (this.input.isKeyPressed(KEYS.JUMP) || this.input.isMobileButtonPressed('jump')) {
            this.player.jump();
        }
        if (this.input.isKeyPressed(KEYS.ATTACK) || this.input.isMouseButtonPressed(0) || this.input.isMobileButtonPressed('attack')) {
            if (this.player.weapon === 'pistol') {
                if (this.player.attackCooldown <= 0) {
                    let damage = CONFIG.COMBAT.ATTACK_DAMAGE;
                    damage += this.player.attackBoost;
                    this.bulletManager.fire(this.player, damage);
                    this.player.attackCooldown = this.player.attackCooldownTime;
                    this.player.isAttacking = true;
                    this.audio.playSound('attack');
                }
            } else {
                if (this.player.attack()) {
                    this.audio.playSound('attack');
                }
            }
        }
        this.player.defend(this.input.isKeyDown(KEYS.DEFEND) || this.input.isMouseButtonDown(2) || this.input.isMobileButtonDown('defend'));
        
        this.aiController.update(deltaTime);
        
        this.player.update(deltaTime);
        this.aiMecha.update(deltaTime);
        
        this.terrain.checkCollision(this.player);
        this.terrain.checkCollision(this.aiMecha);
        
        this.itemManager.update(deltaTime);
        this.bulletManager.update();
        
        const collectedItem = this.itemManager.checkCollisions(this.player);
        if (collectedItem) {
            this.particles.emit('spark', this.player.x + this.player.width / 2, this.player.y);
        }
        this.itemManager.checkCollisions(this.aiMecha);
        
        this.particles.update();
        
        this.checkAttack(this.player, this.aiMecha);
        this.checkAttack(this.aiMecha, this.player);
        
        this.bulletManager.checkCollisions(this.player, this.aiMecha, this.particles, this.audio);
        
        if (this.player.hp <= 0) {
            this.state = GAME_STATE.GAME_OVER;
            this.winner = 'ai';
            this.audio.playSound('victory');
        } else if (this.aiMecha.hp <= 0) {
            this.state = GAME_STATE.GAME_OVER;
            this.winner = 'player';
            this.audio.playSound('victory');
        }
        
        if (this.input.isKeyPressed(KEYS.PAUSE)) {
            this.state = GAME_STATE.DIFFICULTY_SELECT;
        }
    }
    
    checkAttack(attacker, defender) {
        if (attacker.weapon === 'pistol') return;
        
        const hitbox = attacker.getAttackHitbox();
        if (!hitbox) return;
        
        if (this.checkAABB(hitbox, {
            x: defender.x,
            y: defender.y,
            width: defender.width,
            height: defender.height
        })) {
            if (!attacker.hasHit) {
                attacker.hasHit = true;
                
                let damage = attacker.isPlayer ? CONFIG.COMBAT.ATTACK_DAMAGE : this.currentDifficulty.attackDamage;
                damage += attacker.attackBoost;
                if (attacker.weapon === 'knife') {
                    damage += ITEM_TYPES.KNIFE.damageBonus;
                }
                if (defender.isDefending) {
                    damage = Math.floor(damage * (1 - CONFIG.COMBAT.DEFENSE_REDUCTION));
                    this.particles.emit('shield', defender.x + defender.width/2, defender.y + defender.height/2);
                    this.audio.playSound('defend');
                } else {
                    this.particles.emit('hit', defender.x + defender.width/2, defender.y + defender.height/2);
                    this.audio.playSound('hit');
                }
                
                defender.takeDamage(damage);
            }
        } else {
            attacker.hasHit = false;
        }
    }
    
    checkAABB(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }
    
    render() {
        this.ctx.fillStyle = COLORS.DARK_GRAY;
        this.ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        
        this.renderBackground();
        this.renderGround();
        
        if (this.state === GAME_STATE.BATTLE) {
            this.terrain.render(this.ctx);
            this.itemManager.render(this.ctx);
            this.player.render(this.ctx);
            this.aiMecha.render(this.ctx);
            this.bulletManager.render(this.ctx);
            this.particles.render(this.ctx);
            this.renderHUD();
        }
        
        this.renderScanlines();
        
        if (this.state === GAME_STATE.MENU) {
            this.ui.renderMenu(this.ctx);
        } else if (this.state === GAME_STATE.DIFFICULTY_SELECT) {
            this.ui.renderDifficultySelect(this.ctx, this.selectedDifficultyIndex);
        } else if (this.state === GAME_STATE.GAME_OVER) {
            this.ui.renderGameOver(this.ctx, this.winner);
        }
    }
    
    renderBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, CONFIG.HEIGHT);
        gradient.addColorStop(0, '#0a0a15');
        gradient.addColorStop(1, COLORS.INDUSTRIAL_BLUE);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        
        this.ctx.fillStyle = '#2a2a3a';
        for (let i = 0; i < 8; i++) {
            const x = i * 130;
            const h = 100 + Math.sin(i * 1.5) * 80;
            this.ctx.fillRect(x, CONFIG.GROUND_Y - h, 100, h);
        }
        
        this.ctx.fillStyle = COLORS.METAL_SILVER;
        for (let i = 0; i < 4; i++) {
            this.ctx.fillRect(50 + i * 280, 80, 15, CONFIG.GROUND_Y - 80);
        }
        
        this.ctx.fillStyle = COLORS.ENERGY_ORANGE;
        for (let i = 0; i < 12; i++) {
            const y = 100 + i * 35;
            this.ctx.fillRect(45, y, 8, 8);
            this.ctx.fillRect(325, y, 8, 8);
            this.ctx.fillRect(605, y, 8, 8);
            this.ctx.fillRect(885, y, 8, 8);
        }
    }
    
    renderGround() {
        this.ctx.fillStyle = '#2a2a3a';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.WIDTH, CONFIG.HEIGHT - CONFIG.GROUND_Y);
        
        this.ctx.fillStyle = '#1a1a2a';
        for (let i = 0; i < CONFIG.WIDTH; i += 40) {
            this.ctx.fillRect(i, CONFIG.GROUND_Y, 38, 5);
        }
        
        this.ctx.fillStyle = COLORS.METAL_SILVER;
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.WIDTH, 4);
    }
    
    renderHUD() {
        this.ui.renderHealthBar(this.ctx, this.player, 30, 30, true);
        this.ui.renderEnergyBar(this.ctx, this.player, 30, 65);
        
        this.ui.renderHealthBar(this.ctx, this.aiMecha, CONFIG.WIDTH - 230, 30, false);
        this.ui.renderEnergyBar(this.ctx, this.aiMecha, CONFIG.WIDTH - 230, 65);
        
        if (this.player.isDefending) {
            this.ctx.fillStyle = COLORS.SHIELD_PURPLE;
            this.ctx.font = '14px Courier New';
            this.ctx.textAlign = 'left';
            this.ctx.fillText('防御中', 30, 100);
        }
        
        if (this.player.attackBoost > 0) {
            this.ctx.fillStyle = '#e74c3c';
            this.ctx.font = '14px Courier New';
            this.ctx.textAlign = 'left';
            this.ctx.fillText('力量加成 +' + this.player.attackBoost, 30, 100);
        }
        
        this.ctx.fillStyle = '#aaa';
        this.ctx.font = '12px Courier New';
        this.ctx.textAlign = 'right';
        this.ctx.fillText('ESC - 返回', CONFIG.WIDTH - 30, 30);
    }
    
    renderScanlines() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        for (let y = 0; y < CONFIG.HEIGHT; y += 4) {
            this.ctx.fillRect(0, y, CONFIG.WIDTH, 2);
        }
    }
}

// ==================== 启动游戏 ====================
window.addEventListener('load', () => {
    const canvas = document.getElementById('game-canvas');
    new GameEngine(canvas);
});