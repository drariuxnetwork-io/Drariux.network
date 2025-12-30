// ========================================
// JABLIX ARENA - GAME LOGIC
// Combates PvP con monstruos NFT
// ========================================

class JablixArena {
    constructor() {
        this.monsters = [];
        this.selectedMonsters = [];
        this.maxTeamSize = 3;
        this.playerStats = {
            level: 1,
            wins: 0,
            losses: 0,
            drariuxEarned: 0
        };
        this.currentMode = 'adventure';
        this.isInBattle = false;
        
        this.init();
    }
    
    init() {
        this.generateStarterMonsters();
        this.setupEventListeners();
        this.renderMonsters();
        this.updatePlayerStats();
        
        console.log('Jablix Arena initialized');
    }
    
    generateStarterMonsters() {
        // Generate starter monsters for demo
        const monsterTypes = [
            {
                name: 'Guerrero Fuego',
                icon: '🔥',
                type: 'fire',
                rarity: 'common',
                stats: { hp: 100, attack: 25, defense: 15, speed: 20 },
                abilities: ['Ataque de Fuego', 'Escudo Ígneo', 'Furia']
            },
            {
                name: 'Bestia Agua',
                icon: '💧',
                type: 'water',
                rarity: 'common',
                stats: { hp: 120, attack: 20, defense: 20, speed: 15 },
                abilities: ['Chorro de Agua', 'Curación', 'Burbuja Protectora']
            },
            {
                name: 'Golem Tierra',
                icon: '🪨',
                type: 'earth',
                rarity: 'uncommon',
                stats: { hp: 150, attack: 30, defense: 35, speed: 10 },
                abilities: ['Golpe de Tierra', 'Muro de Piedra', 'Terremoto']
            },
            {
                name: 'Dragón Eléctrico',
                icon: '⚡',
                type: 'electric',
                rarity: 'rare',
                stats: { hp: 90, attack: 35, defense: 10, speed: 40 },
                abilities: ['Rayo', 'Carga Eléctrica', 'Parálisis']
            },
            {
                name: 'Quimera Venenosa',
                icon: '🐍',
                type: 'poison',
                rarity: 'epic',
                stats: { hp: 110, attack: 40, defense: 20, speed: 25 },
                abilities: ['Mordida Venenosa', 'Nube Tóxica', 'Acid Spray']
            }
        ];
        
        // Generate 3 starter monsters for the player
        for (let i = 0; i < 3; i++) {
            const template = monsterTypes[i];
            const monster = {
                id: i + 1,
                name: template.name,
                icon: template.icon,
                type: template.type,
                rarity: template.rarity,
                level: 1,
                experience: 0,
                currentHp: template.stats.hp,
                maxHp: template.stats.hp,
                attack: template.stats.attack,
                defense: template.stats.defense,
                speed: template.stats.speed,
                abilities: template.abilities,
                tokenId: `MONSTER${(i + 1).toString().padStart(4, '0')}`
            };
            this.monsters.push(monster);
        }
    }
    
    setupEventListeners() {
        // Game mode selection
        document.querySelectorAll('.mode-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.selectMode(mode);
            });
        });
        
        // Battle controls
        document.getElementById('findBattleBtn').addEventListener('click', () => {
            this.findBattle();
        });
        
        document.getElementById('autoBattleBtn').addEventListener('click', () => {
            this.autoBattle();
        });
        
        document.getElementById('getStarterBtn').addEventListener('click', () => {
            this.getStarterMonster();
        });
        
        // Modal events
        document.getElementById('closeMonsterModal').addEventListener('click', () => {
            this.hideMonsterModal();
        });
        
        document.getElementById('closeBattleModal').addEventListener('click', () => {
            this.hideBattleModal();
        });
    }
    
    selectMode(mode) {
        // Update active mode
        document.querySelectorAll('.mode-card').forEach(card => {
            card.classList.remove('active');
        });
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
        
        this.currentMode = mode;
        
        // Update UI based on mode
        if (mode === 'adventure') {
            this.showAdventureMode();
        } else {
            this.showComingSoon();
        }
    }
    
    showAdventureMode() {
        // Adventure mode is the default, already shown
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Modo Aventura seleccionado', 'info');
        }
    }
    
    showComingSoon() {
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Este modo estará disponible próximamente', 'info');
        }
    }
    
    getStarterMonster() {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor conecta tu wallet primero', 'error');
            }
            return;
        }
        
        // Check if user already has monsters
        if (this.monsters.length >= 3) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Ya tienes monstruos iniciales', 'info');
            }
            return;
        }
        
        // Generate a new starter monster
        const starterTypes = [
            {
                name: 'Cría de Fuego',
                icon: '🔥',
                type: 'fire',
                stats: { hp: 80, attack: 20, defense: 10, speed: 15 },
                abilities: ['Ascuas', 'Defensa Básica']
            },
            {
                name: 'Cría de Agua',
                icon: '💧',
                type: 'water',
                stats: { hp: 90, attack: 15, defense: 15, speed: 12 },
                abilities: ['Burbuja', 'Curación Menor']
            },
            {
                name: 'Cría de Planta',
                icon: '🌱',
                type: 'grass',
                stats: { hp: 100, attack: 18, defense: 18, speed: 8 },
                abilities: ['Látigo Cepa', 'Defensa Natural']
            }
        ];
        
        const randomStarter = starterTypes[Math.floor(Math.random() * starterTypes.length)];
        const newMonster = {
            id: this.monsters.length + 1,
            name: randomStarter.name,
            icon: randomStarter.icon,
            type: randomStarter.type,
            rarity: 'common',
            level: 1,
            experience: 0,
            currentHp: randomStarter.stats.hp,
            maxHp: randomStarter.stats.hp,
            attack: randomStarter.stats.attack,
            defense: randomStarter.stats.defense,
            speed: randomStarter.stats.speed,
            abilities: randomStarter.abilities,
            tokenId: `MONSTER${(this.monsters.length + 1).toString().padStart(4, '0')}`
        };
        
        this.monsters.push(newMonster);
        this.renderMonsters();
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`¡Recibiste ${newMonster.name}!`, 'success');
        }
    }
    
    renderMonsters() {
        const container = document.getElementById('monstersList');
        container.innerHTML = '';
        
        this.monsters.forEach(monster => {
            const isSelected = this.selectedMonsters.includes(monster.id);
            const isInBattle = this.isInBattle;
            
            const monsterCard = document.createElement('div');
            monsterCard.className = `monster-card ${isSelected ? 'selected' : ''} ${isInBattle ? 'in-battle' : ''}`;
            monsterCard.innerHTML = `
                <div class="monster-icon">${monster.icon}</div>
                <div class="monster-name">${monster.name}</div>
                <div class="monster-level">Nivel ${monster.level}</div>
                <div class="monster-stats">
                    <span class="monster-hp">❤️ ${monster.currentHp}/${monster.maxHp}</span>
                    <span class="monster-attack">⚔️ ${monster.attack}</span>
                </div>
                ${!isInBattle ? `<button class="monster-select-btn" onclick="jablixArena.toggleMonsterSelection(${monster.id})">${isSelected ? '✓' : '+'}</button>` : ''}
            `;
            
            if (!isInBattle) {
                monsterCard.addEventListener('click', () => {
                    this.showMonsterDetails(monster);
                });
            }
            
            container.appendChild(monsterCard);
        });
    }
    
    toggleMonsterSelection(monsterId) {
        if (this.isInBattle) return;
        
        const index = this.selectedMonsters.indexOf(monsterId);
        if (index > -1) {
            this.selectedMonsters.splice(index, 1);
        } else {
            if (this.selectedMonsters.length < this.maxTeamSize) {
                this.selectedMonsters.push(monsterId);
            } else {
                if (window.drariuxWeb3) {
                    window.drariuxWeb3.showNotification(`Máximo ${this.maxTeamSize} monstruos permitidos`, 'error');
                }
                return;
            }
        }
        
        this.renderMonsters();
        this.updateBattleField();
    }
    
    updateBattleField() {
        const battleField = document.getElementById('battleField');
        
        if (this.selectedMonsters.length === 0) {
            battleField.innerHTML = `
                <div class="battle-placeholder">
                    <i class="fas fa-swords"></i>
                    <h3>Selecciona tus monstruos para comenzar</h3>
                    <p>Elige hasta 3 monstruos para formar tu equipo</p>
                </div>
            `;
            return;
        }
        
        const selectedMonstersData = this.selectedMonsters.map(id => 
            this.monsters.find(m => m.id === id)
        );
        
        battleField.innerHTML = `
            <div class="team-preview">
                <h4>Tu Equipo (${this.selectedMonsters.length}/${this.maxTeamSize})</h4>
                <div class="selected-monsters">
                    ${selectedMonstersData.map(monster => `
                        <div class="selected-monster-card">
                            <div class="monster-icon">${monster.icon}</div>
                            <div class="monster-name">${monster.name}</div>
                            <div class="monster-level">Nv. ${monster.level}</div>
                            <div class="monster-hp-bar">
                                <div class="hp-fill" style="width: ${(monster.currentHp / monster.maxHp) * 100}%"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="team-stats">
                    <div class="team-stat">
                        <span>HP Total:</span>
                        <span>${selectedMonstersData.reduce((sum, m) => sum + m.currentHp, 0)}</span>
                    </div>
                    <div class="team-stat">
                        <span>Ataque Total:</span>
                        <span>${selectedMonstersData.reduce((sum, m) => sum + m.attack, 0)}</span>
                    </div>
                    <div class="team-stat">
                        <span>Defensa Total:</span>
                        <span>${selectedMonstersData.reduce((sum, m) => sum + m.defense, 0)}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Add CSS for team preview
        const additionalStyles = `
            .team-preview {
                text-align: center;
            }
            .selected-monsters {
                display: flex;
                justify-content: center;
                gap: 1rem;
                margin: 1rem 0;
                flex-wrap: wrap;
            }
            .selected-monster-card {
                background: rgba(10, 22, 40, 0.6);
                border: 1px solid rgba(255, 123, 37, 0.2);
                border-radius: var(--border-radius-sm);
                padding: 1rem;
                min-width: 100px;
                text-align: center;
            }
            .selected-monster-card .monster-icon {
                font-size: 2rem;
                margin-bottom: 0.5rem;
            }
            .selected-monster-card .monster-name {
                font-weight: 600;
                margin-bottom: 0.25rem;
            }
            .selected-monster-card .monster-level {
                color: var(--gray-medium);
                font-size: 0.8rem;
                margin-bottom: 0.5rem;
            }
            .monster-hp-bar {
                width: 100%;
                height: 6px;
                background: rgba(220, 53, 69, 0.3);
                border-radius: 3px;
                overflow: hidden;
            }
            .hp-fill {
                height: 100%;
                background: var(--success);
                transition: width 0.3s ease;
            }
            .team-stats {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 1rem;
                margin-top: 1rem;
            }
            .team-stat {
                display: flex;
                justify-content: space-between;
                padding: 0.5rem;
                background: rgba(10, 22, 40, 0.4);
                border-radius: var(--border-radius-sm);
                font-size: 0.9rem;
            }
        `;
        
        if (!document.getElementById('jablix-extra-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'jablix-extra-styles';
            styleSheet.textContent = additionalStyles;
            document.head.appendChild(styleSheet);
        }
    }
    
    findBattle() {
        if (this.selectedMonsters.length === 0) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Selecciona al menos un monstruo', 'error');
            }
            return;
        }
        
        if (this.isInBattle) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Ya estás en una batalla', 'error');
            }
            return;
        }
        
        this.startBattle();
    }
    
    startBattle() {
        this.isInBattle = true;
        
        // Generate enemy team
        const enemyMonsters = this.generateEnemyTeam();
        
        // Show battle animation
        this.showBattleAnimation(this.selectedMonsters, enemyMonsters);
        
        // Simulate battle
        setTimeout(() => {
            this.simulateBattle(enemyMonsters);
        }, 3000);
    }
    
    generateEnemyTeam() {
        // Generate random enemy monsters based on player level
        const enemyTemplates = [
            { name: 'Esqueleto', icon: '💀', type: 'dark', stats: { hp: 60, attack: 18, defense: 8, speed: 15 } },
            { name: 'Lobo Salvaje', icon: '🐺', type: 'beast', stats: { hp: 70, attack: 22, defense: 10, speed: 25 } },
            { name: 'Murciélago', icon: '🦇', type: 'dark', stats: { hp: 50, attack: 20, defense: 5, speed: 30 } },
            { name: 'Serpiente', icon: '🐍', type: 'poison', stats: { hp: 65, attack: 25, defense: 12, speed: 20 } },
            { name: 'Goblin', icon: '👺', type: 'dark', stats: { hp: 55, attack: 28, defense: 8, speed: 22 } }
        ];
        
        const teamSize = Math.min(this.selectedMonsters.length, 3);
        const enemyTeam = [];
        
        for (let i = 0; i < teamSize; i++) {
            const template = enemyTemplates[Math.floor(Math.random() * enemyTemplates.length)];
            const level = Math.max(1, this.playerStats.level - 1 + Math.floor(Math.random() * 3));
            
            enemyTeam.push({
                id: `enemy_${i}`,
                name: template.name,
                icon: template.icon,
                type: template.type,
                level: level,
                currentHp: Math.floor(template.stats.hp * (1 + (level - 1) * 0.1)),
                maxHp: Math.floor(template.stats.hp * (1 + (level - 1) * 0.1)),
                attack: Math.floor(template.stats.attack * (1 + (level - 1) * 0.1)),
                defense: Math.floor(template.stats.defense * (1 + (level - 1) * 0.1)),
                speed: template.stats.speed
            });
        }
        
        return enemyTeam;
    }
    
    showBattleAnimation(playerTeamIds, enemyTeam) {
        const battleField = document.getElementById('battleField');
        const playerMonsters = playerTeamIds.map(id => this.monsters.find(m => m.id === id));
        
        battleField.innerHTML = `
            <div class="battle-animation">
                <div class="team player-team">
                    ${playerMonsters.map(monster => `
                        <div class="battle-monster ally">
                            <div class="battle-monster-icon">${monster.icon}</div>
                            <div class="battle-monster-name">${monster.name}</div>
                            <div class="battle-monster-hp">
                                <div class="battle-monster-hp-bar" style="width: 100%"></div>
                            </div>
                            <div class="battle-monster-hp-text">${monster.currentHp}/${monster.maxHp}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="vs-indicator">VS</div>
                
                <div class="team enemy-team">
                    ${enemyTeam.map(monster => `
                        <div class="battle-monster enemy">
                            <div class="battle-monster-icon">${monster.icon}</div>
                            <div class="battle-monster-name">${monster.name}</div>
                            <div class="battle-monster-hp">
                                <div class="battle-monster-hp-bar" style="width: 100%"></div>
                            </div>
                            <div class="battle-monster-hp-text">${monster.currentHp}/${monster.maxHp}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Show battle log
        document.getElementById('battleLog').style.display = 'block';
        this.clearBattleLog();
        this.addBattleLogEntry('¡La batalla comienza!', 'special');
    }
    
    simulateBattle(enemyTeam) {
        const playerMonsters = this.selectedMonsters.map(id => 
            ({ ...this.monsters.find(m => m.id === id) })
        );
        const enemyMonsters = enemyTeam.map(m => ({ ...m }));
        
        let round = 1;
        const maxRounds = 10;
        
        const battleInterval = setInterval(() => {
            if (round > maxRounds || this.isTeamDefeated(playerMonsters) || this.isTeamDefeated(enemyMonsters)) {
                clearInterval(battleInterval);
                this.endBattle(playerMonsters, enemyMonsters);
                return;
            }
            
            this.battleRound(playerMonsters, enemyMonsters, round);
            round++;
        }, 1000);
    }
    
    battleRound(playerMonsters, enemyMonsters, round) {
        this.addBattleLogEntry(`--- Ronda ${round} ---`, 'special');
        
        // Player attacks
        playerMonsters.forEach((monster, index) => {
            if (monster.currentHp <= 0) return;
            
            const target = enemyMonsters.find(m => m.currentHp > 0);
            if (!target) return;
            
            const damage = Math.max(1, monster.attack - target.defense + Math.floor(Math.random() * 10) - 5);
            target.currentHp = Math.max(0, target.currentHp - damage);
            
            this.addBattleLogEntry(`${monster.name} ataca a ${target.name} por ${damage} daño`, 'attack');
            this.updateBattleUI();
        });
        
        // Enemy attacks
        enemyMonsters.forEach((monster, index) => {
            if (monster.currentHp <= 0) return;
            
            const target = playerMonsters.find(m => m.currentHp > 0);
            if (!target) return;
            
            const damage = Math.max(1, monster.attack - target.defense + Math.floor(Math.random() * 10) - 5);
            target.currentHp = Math.max(0, target.currentHp - damage);
            
            this.addBattleLogEntry(`${monster.name} ataca a ${target.name} por ${damage} daño`, 'defend');
            this.updateBattleUI();
        });
    }
    
    isTeamDefeated(monsters) {
        return monsters.every(monster => monster.currentHp <= 0);
    }
    
    updateBattleUI() {
        const monsterElements = document.querySelectorAll('.battle-monster');
        monsterElements.forEach((element, index) => {
            const hpBar = element.querySelector('.battle-monster-hp-bar');
            const hpText = element.querySelector('.battle-monster-hp-text');
            
            if (hpBar && hpText) {
                // This is a simplified update - in a real implementation,
                // you'd track which monster is which more carefully
                const maxHp = 100; // Simplified
                const currentHp = Math.max(0, parseInt(hpText.textContent.split('/')[0]) || 0);
                const percentage = (currentHp / maxHp) * 100;
                
                hpBar.style.width = `${percentage}%`;
                
                if (currentHp <= 0) {
                    element.style.opacity = '0.5';
                    element.classList.add('flash');
                }
            }
        });
    }
    
    endBattle(playerMonsters, enemyMonsters) {
        this.isInBattle = false;
        
        const playerWon = !this.isTeamDefeated(playerMonsters) && this.isTeamDefeated(enemyMonsters);
        
        if (playerWon) {
            this.addBattleLogEntry('¡Victoria!', 'special');
            this.playerStats.wins++;
            const drariuxReward = 10 + Math.floor(Math.random() * 20);
            this.playerStats.drariuxEarned += drariuxReward;
            
            // Update monster HP in main array
            playerMonsters.forEach(battleMonster => {
                const originalMonster = this.monsters.find(m => m.id === battleMonster.id);
                if (originalMonster) {
                    originalMonster.currentHp = battleMonster.currentHp;
                    originalMonster.experience += 10;
                    
                    // Check for level up
                    if (originalMonster.experience >= originalMonster.level * 100) {
                        originalMonster.level++;
                        originalMonster.experience = 0;
                        originalMonster.maxHp += 10;
                        originalMonster.attack += 3;
                        originalMonster.defense += 2;
                        originalMonster.currentHp = originalMonster.maxHp;
                        
                        this.addBattleLogEntry(`${originalMonster.name} subió al nivel ${originalMonster.level}!`, 'special');
                    }
                }
            });
            
            this.showBattleResult(true, drariuxReward);
        } else {
            this.addBattleLogEntry('Derrota...', 'special');
            this.playerStats.losses++;
            
            // Heal monsters after defeat
            this.monsters.forEach(monster => {
                monster.currentHp = monster.maxHp;
            });
            
            this.showBattleResult(false, 0);
        }
        
        this.updatePlayerStats();
        this.renderMonsters();
        
        // Hide battle log after delay
        setTimeout(() => {
            document.getElementById('battleLog').style.display = 'none';
            this.updateBattleField();
        }, 5000);
    }
    
    showBattleResult(victory, drariuxReward) {
        const modal = document.getElementById('battleResultModal');
        const title = document.getElementById('battleResultTitle');
        const content = document.getElementById('battleResultContent');
        
        title.textContent = victory ? '¡Victoria!' : 'Derrota';
        
        const icon = victory ? 'fas fa-trophy' : 'fas fa-skull-crossbones';
        const iconColor = victory ? 'var(--success)' : 'var(--danger)';
        
        content.innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <i class="${icon}" style="font-size: 4rem; color: ${iconColor}; margin-bottom: 1rem;"></i>
                <h3 style="margin-bottom: 1rem;">${victory ? '¡Has ganado la batalla!' : 'Has sido derrotado...'}</h3>
                ${victory ? `
                    <div style="background: rgba(40, 167, 69, 0.1); padding: 1rem; border-radius: var(--border-radius); margin-bottom: 1rem;">
                        <p><strong>Recompensa:</strong> ${drariuxReward} DRARIUX</p>
                        <p><strong>Experiencia:</strong> +10 EXP por monstruo</p>
                    </div>
                ` : `
                    <div style="background: rgba(220, 53, 69, 0.1); padding: 1rem; border-radius: var(--border-radius); margin-bottom: 1rem;">
                        <p>Tus monstruos han sido curados.</p>
                        <p>¡Inténtalo de nuevo!</p>
                    </div>
                `}
                <button class="btn btn-primary" onclick="jablixArena.hideBattleModal()">
                    Continuar
                </button>
            </div>
        `;
        
        modal.classList.add('active');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideBattleModal();
        }, 5000);
    }
    
    autoBattle() {
        if (this.selectedMonsters.length === 0) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Selecciona monstruos para auto-batalla', 'error');
            }
            return;
        }
        
        // Simulate multiple battles
        const battleCount = 5;
        let victories = 0;
        let totalDrariux = 0;
        
        for (let i = 0; i < battleCount; i++) {
            const enemyTeam = this.generateEnemyTeam();
            const playerPower = this.calculateTeamPower(this.selectedMonsters);
            const enemyPower = this.calculateTeamPower(enemyTeam.map(m => m.id));
            
            if (playerPower > enemyPower || (playerPower === enemyPower && Math.random() > 0.5)) {
                victories++;
                totalDrariux += 10 + Math.floor(Math.random() * 20);
                
                // Add experience
                this.selectedMonsters.forEach(id => {
                    const monster = this.monsters.find(m => m.id === id);
                    if (monster) {
                        monster.experience += 5;
                    }
                });
            }
        }
        
        this.playerStats.wins += victories;
        this.playerStats.losses += battleCount - victories;
        this.playerStats.drariuxEarned += totalDrariux;
        
        this.updatePlayerStats();
        this.renderMonsters();
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`Auto-batalla: ${victories}/${battleCount} victorias, ${totalDrariux} DRARIUX`, 'success');
        }
    }
    
    calculateTeamPower(monsterIds) {
        return monsterIds.reduce((power, id) => {
            const monster = this.monsters.find(m => m.id === id) || 
                           this.generateEnemyTeam().find(m => m.id === id);
            return power + (monster.attack + monster.defense + monster.currentHp / 10);
        }, 0);
    }
    
    showMonsterDetails(monster) {
        const modal = document.getElementById('monsterModal');
        const title = document.getElementById('monsterModalTitle');
        const content = document.getElementById('monsterDetailContent');
        
        title.textContent = monster.name;
        
        content.innerHTML = `
            <div style="text-align: center; margin-bottom: 2rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">${monster.icon}</div>
                <div class="nft-rarity ${monster.rarity}" style="display: inline-block;">${monster.rarity}</div>
            </div>
            
            <div class="monster-stats-detailed">
                <h4>Estadísticas</h4>
                <div class="stat-row">
                    <span>Nivel:</span>
                    <span>${monster.level}</span>
                </div>
                <div class="stat-row">
                    <span>Experiencia:</span>
                    <span>${monster.experience}/${monster.level * 100}</span>
                </div>
                <div class="stat-row">
                    <span>HP:</span>
                    <span>${monster.currentHp}/${monster.maxHp}</span>
                </div>
                <div class="stat-row">
                    <span>Ataque:</span>
                    <span>${monster.attack}</span>
                </div>
                <div class="stat-row">
                    <span>Defensa:</span>
                    <span>${monster.defense}</span>
                </div>
                <div class="stat-row">
                    <span>Velocidad:</span>
                    <span>${monster.speed}</span>
                </div>
            </div>
            
            <div class="monster-abilities">
                <h4>Habilidades</h4>
                <ul>
                    ${monster.abilities.map(ability => `<li>${ability}</li>`).join('')}
                </ul>
            </div>
            
            <div class="monster-actions" style="margin-top: 2rem; text-align: center;">
                <button class="btn btn-primary" onclick="jablixArena.trainMonster(${monster.id})">
                    <i class="fas fa-dumbbell"></i> Entrenar
                </button>
                <button class="btn btn-secondary" onclick="jablixArena.evolveMonster(${monster.id})">
                    <i class="fas fa-arrow-up"></i> Evolucionar
                </button>
            </div>
        `;
        
        // Add CSS for monster details
        const additionalStyles = `
            .monster-stats-detailed {
                margin-bottom: 2rem;
            }
            .stat-row {
                display: flex;
                justify-content: space-between;
                padding: 0.5rem;
                background: rgba(10, 22, 40, 0.4);
                border-radius: var(--border-radius-sm);
                margin-bottom: 0.5rem;
            }
            .monster-abilities ul {
                list-style: none;
                padding: 0;
            }
            .monster-abilities li {
                padding: 0.5rem;
                background: rgba(255, 123, 37, 0.1);
                border-radius: var(--border-radius-sm);
                margin-bottom: 0.5rem;
                border-left: 3px solid var(--orange-primary);
            }
        `;
        
        if (!document.getElementById('monster-detail-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'monster-detail-styles';
            styleSheet.textContent = additionalStyles;
            document.head.appendChild(styleSheet);
        }
        
        modal.classList.add('active');
    }
    
    hideMonsterModal() {
        document.getElementById('monsterModal').classList.remove('active');
    }
    
    hideBattleModal() {
        document.getElementById('battleResultModal').classList.remove('active');
    }
    
    addBattleLogEntry(message, type) {
        const logContent = document.getElementById('logContent');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        
        logContent.appendChild(entry);
        logContent.scrollTop = logContent.scrollHeight;
    }
    
    clearBattleLog() {
        document.getElementById('logContent').innerHTML = '';
    }
    
    trainMonster(monsterId) {
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Entrenamiento próximamente disponible', 'info');
        }
        this.hideMonsterModal();
    }
    
    evolveMonster(monsterId) {
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Evolución próximamente disponible', 'info');
        }
        this.hideMonsterModal();
    }
    
    updatePlayerStats() {
        document.getElementById('playerLevel').textContent = this.playerStats.level;
        document.getElementById('wins').textContent = this.playerStats.wins;
        document.getElementById('losses').textContent = this.playerStats.losses;
        document.getElementById('drariuxEarned').textContent = this.playerStats.drariuxEarned;
    }
}

// Initialize Jablix Arena when DOM is loaded
let jablixArena;

document.addEventListener('DOMContentLoaded', () => {
    // Wait for main.js to load
    setTimeout(() => {
        jablixArena = new JablixArena();
        console.log('Jablix Arena initialized');
    }, 100);
});