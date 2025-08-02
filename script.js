// Kart sınıfı
class Card {
    constructor(name, cost, type, effect, description, icon = '🎴') {
        this.name = name;
        this.cost = cost;
        this.type = type; // 'attack' veya 'defense'
        this.effect = effect;
        this.description = description;
        this.icon = icon;
        this.id = Math.random().toString(36).substr(2, 9);
    }

    createCardElement() {
        const cardDiv = document.createElement('div');
        cardDiv.className = `card ${this.type}`;
        cardDiv.dataset.cardId = this.id;
        
        cardDiv.innerHTML = `
            <div class="card-cost">${this.cost}</div>
            <div class="card-icon">${this.icon}</div>
            <div class="card-name">${this.name}</div>
            <div class="card-effect">${this.description}</div>
        `;
        
        return cardDiv;
    }
}

// Oyuncu sınıfı
class Player {
    constructor(name, maxHp = 30) {
        this.name = name;
        this.maxHp = maxHp;
        this.hp = maxHp;
        this.energy = 3;
        this.maxEnergy = 3;
        this.deck = [];
        this.hand = [];
        this.discard = [];
        this.buffs = [];
        this.attackBonus = 0;
    }

    drawCard(count = 1) {
        for (let i = 0; i < count; i++) {
            if (this.deck.length === 0) {
                this.shuffleDiscardIntoDeck();
                if (this.deck.length === 0) return;
            }
            const card = this.deck.pop();
            this.hand.push(card);
        }
    }

    shuffleDiscardIntoDeck() {
        this.deck = [...this.discard];
        this.discard = [];
        this.shuffleDeck();
    }

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    playCard(cardIndex) {
        if (cardIndex < 0 || cardIndex >= this.hand.length) return false;
        
        const card = this.hand[cardIndex];
        if (this.energy < card.cost) return false;
        
        this.energy -= card.cost;
        this.hand.splice(cardIndex, 1);
        this.discard.push(card);
        
        return card;
    }

    takeDamage(amount) {
        // Blok kontrolü - tüm blokları topla
        const blockBuffs = this.buffs.filter(buff => buff.type === 'block');
        let totalBlock = blockBuffs.reduce((sum, buff) => sum + buff.value, 0);
        let actualDamage = amount;
        
        if (totalBlock > 0) {
            if (totalBlock >= amount) {
                // Tüm hasarı bloklar
                actualDamage = 0;
                // Blokları azalt
                let remainingDamage = amount;
                for (let buff of blockBuffs) {
                    if (remainingDamage <= 0) break;
                    if (buff.value >= remainingDamage) {
                        buff.value -= remainingDamage;
                        remainingDamage = 0;
                    } else {
                        remainingDamage -= buff.value;
                        buff.value = 0;
                    }
                }
            } else {
                // Kısmi blok
                actualDamage = amount - totalBlock;
                // Tüm blokları sıfırla
                blockBuffs.forEach(buff => buff.value = 0);
            }
        }
        
        this.hp = Math.max(0, this.hp - actualDamage);
        return this.hp <= 0;
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    addBuff(buff) {
        this.buffs.push(buff);
    }

    updateBuffs() {
        this.buffs = this.buffs.filter(buff => buff.duration > 0);
        this.buffs.forEach(buff => buff.duration--);
    }
}

// Düşman sınıfı
class Enemy {
    constructor(name, maxHp = 30) {
        this.name = name;
        this.maxHp = maxHp;
        this.hp = maxHp;
        this.intent = null;
        this.deck = [];
        this.hand = [];
        this.discard = [];
        this.buffs = [];
        this.attackBonus = 0;
    }

    setIntent(intent) {
        this.intent = intent;
    }

    drawCard(count = 1) {
        for (let i = 0; i < count; i++) {
            if (this.deck.length === 0) {
                this.shuffleDiscardIntoDeck();
                if (this.deck.length === 0) return;
            }
            const card = this.deck.pop();
            this.hand.push(card);
        }
    }

    shuffleDiscardIntoDeck() {
        this.deck = [...this.discard];
        this.discard = [];
        this.shuffleDeck();
    }

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    takeDamage(amount) {
        // Blok kontrolü - tüm blokları topla
        const blockBuffs = this.buffs.filter(buff => buff.type === 'block');
        let totalBlock = blockBuffs.reduce((sum, buff) => sum + buff.value, 0);
        let actualDamage = amount;
        
        if (totalBlock > 0) {
            if (totalBlock >= amount) {
                // Tüm hasarı bloklar
                actualDamage = 0;
                // Blokları azalt
                let remainingDamage = amount;
                for (let buff of blockBuffs) {
                    if (remainingDamage <= 0) break;
                    if (buff.value >= remainingDamage) {
                        buff.value -= remainingDamage;
                        remainingDamage = 0;
                    } else {
                        remainingDamage -= buff.value;
                        buff.value = 0;
                    }
                }
            } else {
                // Kısmi blok
                actualDamage = amount - totalBlock;
                // Tüm blokları sıfırla
                blockBuffs.forEach(buff => buff.value = 0);
            }
        }
        
        this.hp = Math.max(0, this.hp - actualDamage);
        return this.hp <= 0;
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    addBuff(buff) {
        this.buffs.push(buff);
    }

    updateBuffs() {
        this.buffs = this.buffs.filter(buff => buff.duration > 0);
        this.buffs.forEach(buff => buff.duration--);
    }
}

// Oyun yöneticisi
class GameManager {
    constructor() {
        this.player = new Player('Oyuncu');
        this.enemy = new Enemy('Düşman');
        this.currentTurn = 'player';
        this.gameLog = [];
        this.isGameOver = false;
        this.currentLevel = 1;
        this.maxLevel = 10;
        
        this.initializeCards();
        this.setupEventListeners();
        this.startNewGame();
    }

    initializeCards() {
        // Saldırı kartları
        this.attackCards = [
            new Card('Yumruk', 1, 'attack', 'damage', '5 hasar ver'),
            new Card('Güçlü Vuruş', 2, 'attack', 'damage', '12 hasar ver'),
            new Card('Çifte Saldırı', 1, 'attack', 'damage', '3 hasar ver, 2 kez'),
            new Card('Kritik Vuruş', 3, 'attack', 'damage', '20 hasar ver'),
            new Card('Güç Artışı', 1, 'attack', 'buff', '+2 saldırı gücü')
        ];

        // Savunma kartları
        this.defenseCards = [
            new Card('Blok', 1, 'defense', 'block', '5 blok'),
            new Card('Güçlü Savunma', 2, 'defense', 'block', '12 blok'),
            new Card('Kalkan', 1, 'defense', 'block', '8 blok'),
            new Card('İyileşme', 2, 'defense', 'heal', '5 can iyileştir'),
            new Card('Savunma Stance', 1, 'defense', 'buff', '+3 blok gücü')
        ];
    }

    setupEventListeners() {
        const endTurnBtn = document.getElementById('end-turn-btn');
        const newGameBtn = document.getElementById('new-game-btn');
        
        // Tıklama desteği
        endTurnBtn.addEventListener('click', () => this.endTurn());
        newGameBtn.addEventListener('click', () => this.startNewGame());
        
        // Dokunma desteği
        endTurnBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.endTurn();
        });
        newGameBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startNewGame();
        });
    }

    startNewGame() {
        this.player = new Player('Oyuncu');
        this.enemy = new Enemy('Düşman');
        this.currentTurn = 'player';
        this.gameLog = [];
        this.isGameOver = false;
        this.currentLevel = 1;

        this.initializePlayerDeck();
        this.createEnemyForLevel(this.currentLevel);

        this.startPlayerTurn();
        this.updateUI();
        this.addLog('Yeni oyun başladı!', 'system');
    }

    initializePlayerDeck() {
        // Oyuncu destesini oluştur - her karttan birden fazla kopya ekle
        this.player.deck = [
            // Saldırı kartları
            new Card('Yumruk', 1, 'attack', 'damage', '5 hasar ver', '👊'),
            new Card('Yumruk', 1, 'attack', 'damage', '5 hasar ver', '👊'),
            new Card('Güçlü Vuruş', 2, 'attack', 'damage', '12 hasar ver', '⚔️'),
            new Card('Güçlü Vuruş', 2, 'attack', 'damage', '12 hasar ver', '⚔️'),
            new Card('Çifte Saldırı', 1, 'attack', 'damage', '3 hasar ver, 2 kez', '⚡'),
            new Card('Kritik Vuruş', 3, 'attack', 'damage', '20 hasar ver', '💥'),
            new Card('Güç Artışı', 1, 'attack', 'buff', '+2 saldırı gücü', '🔥'),
            // Savunma kartları
            new Card('Blok', 1, 'defense', 'block', '5 blok', '🛡️'),
            new Card('Blok', 1, 'defense', 'block', '5 blok', '🛡️'),
            new Card('Güçlü Savunma', 2, 'defense', 'block', '12 blok', '🛡️'),
            new Card('Kalkan', 1, 'defense', 'block', '8 blok', '🛡️'),
            new Card('Kalkan', 1, 'defense', 'block', '8 blok', '🛡️'),
            new Card('İyileşme', 2, 'defense', 'heal', '5 can iyileştir', '💚'),
            new Card('Savunma Stance', 1, 'defense', 'buff', '+3 blok gücü', '🛡️')
        ];
        this.player.shuffleDeck();
    }

    createEnemyForLevel(level) {
        const enemyData = [
            { name: 'Goblin', icon: '👹', hp: 20 },
            { name: 'Orc', icon: '👺', hp: 25 },
            { name: 'Troll', icon: '🧌', hp: 30 },
            { name: 'Dragon', icon: '🐉', hp: 35 },
            { name: 'Demon', icon: '👿', hp: 40 },
            { name: 'Vampire', icon: '🧛', hp: 45 },
            { name: 'Lich', icon: '💀', hp: 50 },
            { name: 'Dark Knight', icon: '⚔️', hp: 55 },
            { name: 'Shadow Lord', icon: '👻', hp: 60 },
            { name: 'Final Boss', icon: '👑', hp: 100 }
        ];
        
        const enemyInfo = enemyData[level - 1] || { name: 'Düşman', icon: '👤', hp: 20 };
        const baseHp = enemyInfo.hp + (level - 1) * 5;
        const maxHp = level === 10 ? 100 : baseHp; // Boss daha güçlü
        
        this.enemy = new Enemy(enemyInfo.name, maxHp);
        this.enemy.icon = enemyInfo.icon; // Düşman ikonunu ekle
        
        this.addLog(`Seviye ${level}: ${enemyInfo.icon} ${enemyInfo.name} ile savaş!`, 'system');
    }



    startPlayerTurn() {
        this.currentTurn = 'player';
        this.player.energy = this.player.maxEnergy;
        this.player.drawCard(5);
        this.player.updateBuffs();
        this.setEnemyIntent();
        this.updateUI();
        this.addLog('Senin turun!', 'player');
    }

    setEnemyIntent() {
        const baseAttack = 5 + (this.currentLevel - 1) * 2;
        const strongAttack = 8 + (this.currentLevel - 1) * 3;
        const defense = 3 + (this.currentLevel - 1);
        const heal = 5 + Math.floor(this.currentLevel / 2);
        
        const intents = [
            { type: 'attack', value: baseAttack, description: `Saldırı: ${baseAttack}` },
            { type: 'attack', value: strongAttack, description: `Güçlü Saldırı: ${strongAttack}` },
            { type: 'defend', value: defense, description: `Savunma: ${defense}` },
            { type: 'buff', value: 2, description: 'Güç Artışı: +2' },
            { type: 'heal', value: heal, description: `İyileşme: ${heal}` }
        ];
        
        // Boss için özel niyetler
        if (this.currentLevel === 10) {
            intents.push({ type: 'attack', value: 25, description: 'Ölüm Vuruşu: 25' });
            intents.push({ type: 'attack', value: 15, description: 'Çifte Saldırı: 15x2' });
        }
        
        this.enemy.intent = intents[Math.floor(Math.random() * intents.length)];
        document.getElementById('enemy-intent').textContent = this.enemy.intent.description;
    }

    endTurn() {
        if (this.currentTurn !== 'player' || this.isGameOver) return;

        this.currentTurn = 'enemy';
        this.addLog('Turu bitirdin, düşmanın sırası!', 'system');
        this.updateUI();
        
        setTimeout(() => this.enemyTurn(), 1000);
    }

    enemyTurn() {
        if (this.isGameOver) return;

        this.enemy.updateBuffs();
        this.executeEnemyIntent();
        
        setTimeout(() => {
            this.startPlayerTurn();
        }, 1500);
    }

    executeEnemyIntent() {
        if (!this.enemy.intent) return;

        switch (this.enemy.intent.type) {
            case 'attack':
                this.player.takeDamage(this.enemy.intent.value);
                this.addLog(`Düşman ${this.enemy.intent.value} hasar verdi!`, 'enemy');
                this.showDamageAnimation(this.player, this.enemy.intent.value);
                
                // Çifte Saldırı kontrolü
                if (this.enemy.intent.description.includes('Çifte Saldırı')) {
                    setTimeout(() => {
                        this.player.takeDamage(this.enemy.intent.value);
                        this.addLog(`Düşman ikinci vuruş: ${this.enemy.intent.value} hasar!`, 'enemy');
                        this.showDamageAnimation(this.player, this.enemy.intent.value);
                        this.updateUI();
                        this.checkGameOver();
                    }, 500);
                }
                break;
            case 'defend':
                this.enemy.addBuff({ type: 'block', value: this.enemy.intent.value, duration: 1 });
                this.addLog(`Düşman ${this.enemy.intent.value} blok kazandı!`, 'enemy');
                break;
            case 'buff':
                this.enemy.attackBonus += this.enemy.intent.value;
                this.addLog(`Düşman saldırı gücü +${this.enemy.intent.value} arttı!`, 'enemy');
                break;
            case 'heal':
                this.enemy.heal(this.enemy.intent.value);
                this.addLog(`Düşman ${this.enemy.intent.value} can iyileştirdi!`, 'enemy');
                break;
        }
    }

    executeCardEffect(caster, target, card) {
        switch (card.effect) {
            case 'damage':
                const damage = this.calculateDamage(card, caster);
                target.takeDamage(damage);
                this.addLog(`${caster.name} ${target.name}'a ${damage} hasar verdi!`, caster === this.player ? 'player' : 'enemy');
                
                // Hasar animasyonu
                this.showDamageAnimation(target, damage);
                
                // Çifte Saldırı için ikinci vuruş
                if (card.name === 'Çifte Saldırı') {
                    setTimeout(() => {
                        const secondDamage = this.calculateDamage(card, caster);
                        target.takeDamage(secondDamage);
                        this.addLog(`${caster.name} ikinci vuruş: ${secondDamage} hasar!`, caster === this.player ? 'player' : 'enemy');
                        this.showDamageAnimation(target, secondDamage);
                        this.updateUI();
                        this.checkGameOver();
                    }, 500);
                }
                break;
            case 'block':
                const block = this.calculateBlock(card, caster);
                caster.addBuff({ type: 'block', value: block, duration: 1 });
                this.addLog(`${caster.name} ${block} blok kazandı!`, caster === this.player ? 'player' : 'enemy');
                break;
            case 'heal':
                const heal = 5;
                caster.heal(heal);
                this.addLog(`${caster.name} ${heal} can iyileştirdi!`, caster === this.player ? 'player' : 'enemy');
                break;
            case 'buff':
                if (card.name === 'Güç Artışı') {
                    caster.attackBonus += 2;
                    this.addLog(`${caster.name} saldırı gücü arttı!`, caster === this.player ? 'player' : 'enemy');
                } else if (card.name === 'Savunma Stance') {
                    caster.addBuff({ type: 'block_bonus', value: 3, duration: 3 });
                    this.addLog(`${caster.name} blok gücü arttı!`, caster === this.player ? 'player' : 'enemy');
                }
                break;
        }
    }

    calculateDamage(card, caster) {
        let baseDamage = 0;
        switch (card.name) {
            case 'Yumruk': baseDamage = 5; break;
            case 'Güçlü Vuruş': baseDamage = 12; break;
            case 'Çifte Saldırı': baseDamage = 3; break;
            case 'Kritik Vuruş': baseDamage = 20; break;
        }
        
        // Saldırı bonusu ekle
        const totalDamage = baseDamage + caster.attackBonus;
        this.addLog(`${caster.name} hasar hesaplaması: ${baseDamage} + ${caster.attackBonus} = ${totalDamage}`, 'system');
        
        return totalDamage;
    }

    calculateBlock(card, caster) {
        let baseBlock = 0;
        switch (card.name) {
            case 'Blok': baseBlock = 5; break;
            case 'Güçlü Savunma': baseBlock = 12; break;
            case 'Kalkan': baseBlock = 8; break;
        }
        
        // Blok bonusu ekle
        const blockBonus = caster.buffs.find(buff => buff.type === 'block_bonus');
        if (blockBonus) {
            baseBlock += blockBonus.value;
        }
        
        return baseBlock;
    }

    playCard(cardIndex) {
        if (this.currentTurn !== 'player' || this.isGameOver) return;
        
        const card = this.player.playCard(cardIndex);
        if (card) {
            this.executeCardEffect(this.player, this.enemy, card);
            this.updateUI();
            this.checkGameOver();
        }
    }

    checkGameOver() {
        if (this.player.hp <= 0) {
            this.isGameOver = true;
            this.addLog('Oyun bitti! Düşman kazandı!', 'system');
        } else if (this.enemy.hp <= 0) {
            this.addLog(`${this.enemy.name} yenildi!`, 'player');
            
            if (this.currentLevel === this.maxLevel) {
                this.isGameOver = true;
                this.addLog('🎉 TEBRİKLER! OYUNU KAZANDIN! 🎉', 'system');
            } else {
                this.nextLevel();
            }
        }
    }

    nextLevel() {
        this.currentLevel++;
        this.addLog(`Seviye ${this.currentLevel}'e geçiliyor...`, 'system');
        
        // Oyuncuya ödül ver
        this.player.heal(10);
        this.addLog('Can iyileştirildi!', 'system');
        
        // Yeni düşman oluştur
        this.createEnemyForLevel(this.currentLevel);
        
        // Yeni tur başlat
        this.startPlayerTurn();
    }

    addLog(message, type) {
        this.gameLog.push({ message, type, timestamp: Date.now() });
        this.updateLogUI();
    }

    updateLogUI() {
        const logContainer = document.getElementById('game-log');
        logContainer.innerHTML = '';
        
        this.gameLog.slice(-10).forEach(log => {
            const logEntry = document.createElement('div');
            logEntry.className = `log-entry ${log.type}`;
            logEntry.textContent = log.message;
            logContainer.appendChild(logEntry);
        });
        
        logContainer.scrollTop = logContainer.scrollHeight;
    }

    updateUI() {
        // Seviye bilgisi
        document.getElementById('current-level').textContent = this.currentLevel;
        
        // Oyuncu istatistikleri
        document.getElementById('player-hp-text').textContent = `${this.player.hp}/${this.player.maxHp}`;
        document.getElementById('player-energy').textContent = this.player.energy;
        
        // Oyuncu can barı
        const playerHpPercent = (this.player.hp / this.player.maxHp) * 100;
        document.getElementById('player-hp-fill').style.width = `${playerHpPercent}%`;
        
        // Düşman istatistikleri
        document.getElementById('enemy-display-name').textContent = this.enemy.name;
        document.getElementById('enemy-name').textContent = this.enemy.name;
        document.getElementById('enemy-hp-text').textContent = `${this.enemy.hp}/${this.enemy.maxHp}`;
        document.getElementById('enemy-icon').textContent = this.enemy.icon || '👤';
        
        // Düşman can barı
        const enemyHpPercent = (this.enemy.hp / this.enemy.maxHp) * 100;
        document.getElementById('enemy-hp-fill').style.width = `${enemyHpPercent}%`;
        
        // Deste bilgileri
        document.getElementById('deck-count').textContent = this.player.deck.length;
        document.getElementById('discard-count').textContent = this.player.discard.length;
        
        // El kartları
        this.updateHandUI();
        
        // Buff'lar
        this.updateBuffsUI();
        this.updateEnemyBuffsUI();
        
        // Buton durumu
        document.getElementById('end-turn-btn').disabled = this.currentTurn !== 'player' || this.isGameOver;
    }

    updateHandUI() {
        const handContainer = document.getElementById('hand');
        handContainer.innerHTML = '';
        
        this.player.hand.forEach((card, index) => {
            const cardElement = card.createCardElement();
            
            // Oynanamayan kartları işaretle
            if (this.player.energy < card.cost) {
                cardElement.classList.add('unplayable');
            }
            
            // Hem tıklama hem dokunma desteği
            cardElement.addEventListener('click', () => this.playCard(index));
            cardElement.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.playCard(index);
            });
            
            handContainer.appendChild(cardElement);
        });
    }

    updateBuffsUI() {
        const buffsContainer = document.getElementById('player-buffs');
        buffsContainer.innerHTML = '';
        
        // Blok göstergesi ekle
        const blockBuffs = this.player.buffs.filter(buff => buff.type === 'block');
        const totalBlock = blockBuffs.reduce((sum, buff) => sum + buff.value, 0);
        
        if (totalBlock > 0) {
            const blockIndicator = document.createElement('div');
            blockIndicator.className = 'block-indicator';
            blockIndicator.textContent = `🛡️ ${totalBlock}`;
            buffsContainer.appendChild(blockIndicator);
        }
        
        // Diğer buff'ları göster
        this.player.buffs.forEach(buff => {
            if (buff.type !== 'block') {
                const buffElement = document.createElement('div');
                buffElement.className = 'buff';
                buffElement.textContent = `${buff.type}: ${buff.value}`;
                buffsContainer.appendChild(buffElement);
            }
        });
    }

    updateEnemyBuffsUI() {
        const buffsContainer = document.getElementById('enemy-buffs');
        buffsContainer.innerHTML = '';
        
        // Blok göstergesi ekle
        const blockBuffs = this.enemy.buffs.filter(buff => buff.type === 'block');
        const totalBlock = blockBuffs.reduce((sum, buff) => sum + buff.value, 0);
        
        if (totalBlock > 0) {
            const blockIndicator = document.createElement('div');
            blockIndicator.className = 'block-indicator';
            blockIndicator.textContent = `🛡️ ${totalBlock}`;
            buffsContainer.appendChild(blockIndicator);
        }
        
        // Diğer buff'ları göster
        this.enemy.buffs.forEach(buff => {
            if (buff.type !== 'block') {
                const buffElement = document.createElement('div');
                buffElement.className = 'buff';
                buffElement.textContent = `${buff.type}: ${buff.value}`;
                buffsContainer.appendChild(buffElement);
            }
        });
    }

    showDamageAnimation(target, damage) {
        const targetElement = target === this.player ? 
            document.getElementById('player') : 
            document.getElementById('enemy');
        
        const damageText = document.createElement('div');
        damageText.className = 'damage-text';
        damageText.textContent = `-${damage}`;
        damageText.style.position = 'absolute';
        damageText.style.color = '#ff0000';
        damageText.style.fontSize = '24px';
        damageText.style.fontWeight = 'bold';
        damageText.style.pointerEvents = 'none';
        damageText.style.zIndex = '1000';
        
        targetElement.appendChild(damageText);
        
        // Animasyon
        let opacity = 1;
        let y = 0;
        const animate = () => {
            opacity -= 0.05;
            y -= 2;
            damageText.style.opacity = opacity;
            damageText.style.transform = `translateY(${y}px)`;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                damageText.remove();
            }
        };
        
        requestAnimationFrame(animate);
    }
}

// Oyunu başlat
document.addEventListener('DOMContentLoaded', () => {
    window.gameManager = new GameManager();
}); 