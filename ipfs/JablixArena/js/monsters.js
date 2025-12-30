// ========================================
// JABLIX ARENA - MONSTER METADATA
// Base de datos de monstruos y batallas
// ========================================

class JablixMonsterDB {
    constructor() {
        this.monsters = [];
        this.battles = [];
        this.tournaments = [];
        
        this.init();
    }
    
    init() {
        this.generateMonsterDatabase();
        this.generateBattleRecords();
        this.generateTournamentHistory();
        this.setupEventListeners();
        this.loadMonsterStats();
        
        console.log('Jablix Monster Database initialized');
    }
    
    generateMonsterDatabase() {
        // Generate comprehensive monster database
        const monsterTypes = [
            {
                id: 'FIRE_001',
                name: 'Dragón de Fuego',
                icon: '🐉',
                type: 'fire',
                rarity: 'legendary',
                baseStats: { hp: 150, attack: 45, defense: 25, speed: 30 },
                abilities: ['Aliento de Fuego', 'Escudo Ígneo', 'Furia Ardiente'],
                description: 'Un majestuoso dragón que domina las llamas.'
            },
            {
                id: 'WATER_001',
                name: 'Kraken Anciano',
                icon: '🐙',
                type: 'water',
                rarity: 'epic',
                baseStats: { hp: 180, attack: 35, defense: 40, speed: 15 },
                abilities: ['Tsunami', 'Muro de Agua', 'Curación Profunda'],
                description: 'Un antiguo kraken de las profundidades.'
            },
            {
                id: 'EARTH_001',
                name: 'Golem de Piedra',
                icon: '🗿',
                type: 'earth',
                rarity: 'rare',
                baseStats: { hp: 200, attack: 30, defense: 50, speed: 10 },
                abilities: ['Terremoto', 'Muro de Piedra', 'Fortaleza'],
                description: 'Un golem inmóvil de piedra ancestral.'
            },
            {
                id: 'ELECTRIC_001',
                name: 'Fénix Eléctrico',
                icon: '⚡',
                type: 'electric',
                rarity: 'epic',
                baseStats: { hp: 120, attack: 40, defense: 15, speed: 50 },
                abilities: ['Rayo', 'Carga Eléctrica', 'Parálisis'],
                description: 'Un fénix que surge de las tormentas.'
            },
            {
                id: 'POISON_001',
                name: 'Serpiente de Ébano',
                icon: '🐍',
                type: 'poison',
                rarity: 'rare',
                baseStats: { hp: 140, attack: 38, defense: 20, speed: 25 },
                abilities: ['Mordida Venenosa', 'Nube Tóxica', 'Acid Spray'],
                description: 'Una serpiente mortal con veneno paralizante.'
            },
            {
                id: 'DARK_001',
                name: 'Sombra Eterna',
                icon: '👻',
                type: 'dark',
                rarity: 'legendary',
                baseStats: { hp: 130, attack: 42, defense: 22, speed: 35 },
                abilities: ['Sombra Oscura', 'Absorción', 'Miedo'],
                description: 'Una entidad de las sombras más profundas.'
            }
        ];
        
        // Generate variants for each base type
        monsterTypes.forEach(base => {
            // Generate 25 variants of each base monster
            for (let i = 1; i <= 25; i++) {
                const variant = {
                    ...base,
                    id: `${base.id}_${i.toString().padStart(3, '0')}`,
                    name: `${base.name} #${i}`,
                    level: Math.floor(Math.random() * 50) + 1,
                    experience: Math.floor(Math.random() * 10000),
                    currentHp: base.baseStats.hp,
                    maxHp: base.baseStats.hp,
                    tokenId: `JABLIX_${base.type}_${i.toString().padStart(4, '0')}`,
                    owner: this.generateRandomAddress(),
                    price: this.calculatePrice(base.rarity, i)
                };
                
                // Scale stats based on level
                const levelMultiplier = 1 + (variant.level - 1) * 0.02;
                variant.attack = Math.floor(base.baseStats.attack * levelMultiplier);
                variant.defense = Math.floor(base.baseStats.defense * levelMultiplier);
                variant.speed = Math.floor(base.baseStats.speed * levelMultiplier);
                variant.maxHp = Math.floor(base.baseStats.hp * levelMultiplier);
                variant.currentHp = variant.maxHp;
                
                this.monsters.push(variant);
            }
        });
    }
    
    generateBattleRecords() {
        const battleTypes = ['pvp', 'pve', 'tournament'];
        const results = ['victory', 'defeat'];
        
        for (let i = 1; i <= 1000; i++) {
            const battle = {
                id: `BATTLE_${i.toString().padStart(6, '0')}`,
                type: battleTypes[Math.floor(Math.random() * battleTypes.length)],
                result: results[Math.floor(Math.random() * results.length)],
                timestamp: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
                player1: this.generateRandomAddress(),
                player2: this.generateRandomAddress(),
                monsters1: this.selectRandomMonsters(3),
                monsters2: this.selectRandomMonsters(3),
                rounds: Math.floor(Math.random() * 10) + 3,
                reward: Math.floor(Math.random() * 50) + 10
            };
            
            this.battles.push(battle);
        }
        
        // Sort battles by timestamp (newest first)
        this.battles.sort((a, b) => b.timestamp - a.timestamp);
    }
    
    generateTournamentHistory() {
        const tournamentTypes = ['weekly', 'monthly', 'special'];
        
        for (let i = 1; i <= 50; i++) {
            const tournament = {
                id: `TOURNAMENT_${i.toString().padStart(3, '0')}`,
                name: `Torneo ${tournamentTypes[Math.floor(Math.random() * tournamentTypes.length)]} #${i}`,
                startDate: Date.now() - Math.floor(Math.random() * 90 * 24 * 60 * 60 * 1000),
                duration: Math.floor(Math.random() * 7) + 1, // 1-7 days
                participants: Math.floor(Math.random() * 64) + 16, // 16-80 participants
                prizePool: Math.floor(Math.random() * 10000) + 1000,
                winner: this.generateRandomAddress(),
                status: Math.random() > 0.7 ? 'active' : 'completed'
            };
            
            this.tournaments.push(tournament);
        }
        
        // Sort tournaments by start date (newest first)
        this.tournaments.sort((a, b) => b.startDate - a.startDate);
    }
    
    selectRandomMonsters(count) {
        const selected = [];
        const shuffled = [...this.monsters].sort(() => 0.5 - Math.random());
        
        for (let i = 0; i < Math.min(count, shuffled.length); i++) {
            selected.push(shuffled[i].id);
        }
        
        return selected;
    }
    
    generateRandomAddress() {
        return '0x' + Array.from({length: 64}, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    }
    
    calculatePrice(rarity, number) {
        const basePrices = {
            common: 0.5,
            uncommon: 2,
            rare: 5,
            epic: 15,
            legendary: 50
        };
        
        const basePrice = basePrices[rarity] || 1;
        const numberMultiplier = 1 + (number - 1) * 0.1; // 10% increase per number
        const randomMultiplier = 0.8 + Math.random() * 0.4; // 80% to 120%
        
        return basePrice * numberMultiplier * randomMultiplier;
    }
    
    setupEventListeners() {
        // Filter controls
        document.getElementById('battleTypeFilter')?.addEventListener('change', () => {
            this.filterBattles();
        });
        
        document.getElementById('battleResultFilter')?.addEventListener('change', () => {
            this.filterBattles();
        });
        
        document.getElementById('battleSearch')?.addEventListener('input', () => {
            this.filterBattles();
        });
    }
    
    loadMonsterStats() {
        // Update main stats
        document.getElementById('totalMonsters').textContent = this.monsters.length.toLocaleString();
        document.getElementById('totalBattles').textContent = this.battles.length.toLocaleString();
        document.getElementById('totalTournaments').textContent = this.tournaments.length.toLocaleString();
        
        // Render initial lists
        this.renderBattleList();
        this.renderTournamentList();
    }
    
    filterBattles() {
        const typeFilter = document.getElementById('battleTypeFilter')?.value || 'all';
        const resultFilter = document.getElementById('battleResultFilter')?.value || 'all';
        const searchTerm = document.getElementById('battleSearch')?.value.toLowerCase() || '';
        
        let filteredBattles = this.battles.filter(battle => {
            if (typeFilter !== 'all' && battle.type !== typeFilter) return false;
            if (resultFilter !== 'all' && battle.result !== resultFilter) return false;
            if (searchTerm && !battle.id.toLowerCase().includes(searchTerm)) return false;
            
            return true;
        });
        
        this.renderBattleList(filteredBattles);
    }
    
    renderBattleList(battles = null) {
        const battleList = document.getElementById('battleList');
        if (!battleList) return;
        
        const battlesToRender = battles || this.battles.slice(0, 20); // Show first 20
        
        battleList.innerHTML = battlesToRender.map(battle => `
            <div class="battle-record">
                <div class="battle-header">
                    <div class="battle-id">${battle.id}</div>
                    <div class="battle-type ${battle.type}">${battle.type.toUpperCase()}</div>
                    <div class="battle-result ${battle.result}">${battle.result === 'victory' ? 'Victoria' : 'Derrota'}</div>
                </div>
                <div class="battle-info">
                    <div class="battle-players">
                        <div class="player">
                            <span class="label">Jugador 1:</span>
                            <span class="address">${this.formatAddress(battle.player1)}</span>
                        </div>
                        <div class="player">
                            <span class="label">Jugador 2:</span>
                            <span class="address">${this.formatAddress(battle.player2)}</span>
                        </div>
                    </div>
                    <div class="battle-stats">
                        <span class="rounds">${battle.rounds} rondas</span>
                        <span class="reward">${battle.reward} DRARIUX</span>
                        <span class="date">${new Date(battle.timestamp).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Add CSS for battle records
        this.addBattleStyles();
    }
    
    renderTournamentList() {
        const tournamentList = document.getElementById('tournamentList');
        if (!tournamentList) return;
        
        tournamentList.innerHTML = this.tournaments.slice(0, 10).map(tournament => `
            <div class="tournament-record">
                <div class="tournament-header">
                    <div class="tournament-name">${tournament.name}</div>
                    <div class="tournament-status ${tournament.status}">${tournament.status === 'active' ? 'Activo' : 'Completado'}</div>
                </div>
                <div class="tournament-info">
                    <div class="tournament-stats">
                        <span class="participants">${tournament.participants} participantes</span>
                        <span class="prize">${tournament.prizePool} DRARIUX</span>
                        <span class="duration">${tournament.duration} días</span>
                    </div>
                    <div class="tournament-winner">
                        Ganador: ${tournament.status === 'completed' ? this.formatAddress(tournament.winner) : 'En curso'}
                    </div>
                </div>
            </div>
        `).join('');
        
        // Add CSS for tournament records
        this.addTournamentStyles();
    }
    
    addBattleStyles() {
        if (document.getElementById('battle-styles')) return;
        
        const styleSheet = document.createElement('style');
        styleSheet.id = 'battle-styles';
        styleSheet.textContent = `
            .battle-record {
                background: rgba(10, 22, 40, 0.4);
                border: 1px solid rgba(255, 123, 37, 0.2);
                border-radius: var(--border-radius-sm);
                padding: 1rem;
                margin-bottom: 0.75rem;
                transition: var(--transition-fast);
            }
            
            .battle-record:hover {
                border-color: var(--orange-primary);
            }
            
            .battle-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .battle-id {
                font-family: monospace;
                font-weight: 600;
                color: var(--orange-primary);
            }
            
            .battle-type {
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .battle-type.pvp {
                background: rgba(220, 53, 69, 0.2);
                color: var(--danger);
            }
            
            .battle-type.pve {
                background: rgba(40, 167, 69, 0.2);
                color: var(--success);
            }
            
            .battle-type.tournament {
                background: rgba(255, 193, 7, 0.2);
                color: var(--warning);
            }
            
            .battle-result {
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .battle-result.victory {
                background: rgba(40, 167, 69, 0.2);
                color: var(--success);
            }
            
            .battle-result.defeat {
                background: rgba(220, 53, 69, 0.2);
                color: var(--danger);
            }
            
            .battle-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1rem;
            }
            
            .battle-players {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .player {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .player .label {
                color: var(--gray-medium);
                font-size: 0.9rem;
            }
            
            .player .address {
                font-family: monospace;
                font-size: 0.8rem;
                color: var(--orange-primary);
            }
            
            .battle-stats {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .battle-stats span {
                font-size: 0.9rem;
            }
            
            .battle-stats .rounds {
                color: var(--gray-medium);
            }
            
            .battle-stats .reward {
                color: var(--orange-primary);
                font-weight: 600;
            }
            
            .battle-stats .date {
                color: var(--gray-medium);
                font-size: 0.8rem;
            }
            
            @media (max-width: 768px) {
                .battle-info {
                    grid-template-columns: 1fr;
                }
            }
        `;
        
        document.head.appendChild(styleSheet);
    }
    
    addTournamentStyles() {
        if (document.getElementById('tournament-styles')) return;
        
        const styleSheet = document.createElement('style');
        styleSheet.id = 'tournament-styles';
        styleSheet.textContent = `
            .tournament-record {
                background: rgba(10, 22, 40, 0.4);
                border: 1px solid rgba(255, 123, 37, 0.2);
                border-radius: var(--border-radius-sm);
                padding: 1rem;
                margin-bottom: 0.75rem;
                transition: var(--transition-fast);
            }
            
            .tournament-record:hover {
                border-color: var(--orange-primary);
            }
            
            .tournament-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .tournament-name {
                font-weight: 600;
                color: var(--orange-primary);
            }
            
            .tournament-status {
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .tournament-status.active {
                background: rgba(40, 167, 69, 0.2);
                color: var(--success);
            }
            
            .tournament-status.completed {
                background: rgba(169, 184, 200, 0.2);
                color: var(--gray-medium);
            }
            
            .tournament-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1rem;
            }
            
            .tournament-stats {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .tournament-stats span {
                font-size: 0.9rem;
            }
            
            .tournament-stats .participants {
                color: var(--gray-medium);
            }
            
            .tournament-stats .prize {
                color: var(--orange-primary);
                font-weight: 600;
            }
            
            .tournament-stats .duration {
                color: var(--gray-medium);
            }
            
            .tournament-winner {
                font-family: monospace;
                font-size: 0.8rem;
                color: var(--orange-primary);
                display: flex;
                align-items: center;
            }
            
            @media (max-width: 768px) {
                .tournament-info {
                    grid-template-columns: 1fr;
                }
            }
        `;
        
        document.head.appendChild(styleSheet);
    }
    
    formatAddress(address) {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }
    
    // Get monster by ID
    getMonster(monsterId) {
        return this.monsters.find(m => m.id === monsterId);
    }
    
    // Get battle by ID
    getBattle(battleId) {
        return this.battles.find(b => b.id === battleId);
    }
    
    // Get tournament by ID
    getTournament(tournamentId) {
        return this.tournaments.find(t => t.id === tournamentId);
    }
    
    // Get monsters by owner
    getMonstersByOwner(ownerAddress) {
        return this.monsters.filter(m => m.owner === ownerAddress);
    }
    
    // Get top monsters by stat
    getTopMonstersByStat(stat, limit = 10) {
        return [...this.monsters]
            .sort((a, b) => b[stat] - a[stat])
            .slice(0, limit);
    }
    
    // Export monster data
    exportMonsterData() {
        return {
            monsters: this.monsters,
            battles: this.battles,
            tournaments: this.tournaments,
            totalMonsters: this.monsters.length,
            totalBattles: this.battles.length,
            exportDate: Date.now()
        };
    }
    
    // Import monster data
    importMonsterData(data) {
        this.monsters = data.monsters || [];
        this.battles = data.battles || [];
        this.tournaments = data.tournaments || [];
        
        this.loadMonsterStats();
        this.renderBattleList();
        this.renderTournamentList();
    }
}

// Initialize monster database
let monsterDB;

document.addEventListener('DOMContentLoaded', () => {
    monsterDB = new JablixMonsterDB();
    
    // Make it globally available
    window.monsterDB = monsterDB;
    
    console.log('Jablix Monster Database ready');
});