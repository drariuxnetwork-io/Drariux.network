// ========================================
// ALTRIUX TRIBAL - GAME LOGIC
// Fork de Renaissance Kingdoms con mecánicas Web3
// ========================================

// ========================================
// SISTEMA DE TIEMPO ALTRIUX
// 1 hora real = 2 horas de juego
// Año = 14 meses, Mes = 28 días
// Génesis: 15/12/2025
// ========================================
class AltriuxTimeSystem {
    constructor() {
        this.GENESIS_DATE = new Date('2025-12-15T00:00:00Z');
        this.REAL_TO_ALTRIUX_RATIO = 2; // 1 hora real = 2 horas Altriux
        this.ALTIRUX_MONTHS_PER_YEAR = 14;
        this.ALTIRUX_DAYS_PER_MONTH = 28;
        this.ALTIRUX_HOURS_PER_DAY = 24;
        
        this.monthNames = [
            'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo',
            'Octavo', 'Noveno', 'Décimo', 'Undécimo', 'Duodécimo', 'Decimotercero', 'Decimocuarto'
        ];
    }
    
    getCurrentAltriuxTime() {
        const now = new Date();
        const realTimeElapsed = now - this.GENESIS_DATE;
        const altriuxTimeElapsed = realTimeElapsed * this.REAL_TO_ALTRIUX_RATIO;
        
        const altriuxDate = new Date(this.GENESIS_DATE.getTime() + altriuxTimeElapsed);
        
        // Calculate Altriux calendar
        const totalDays = Math.floor(altriuxTimeElapsed / (1000 * 60 * 60 * 24));
        const year = Math.floor(totalDays / (this.ALTIRUX_MONTHS_PER_YEAR * this.ALTIRUX_DAYS_PER_MONTH));
        const dayOfYear = totalDays % (this.ALTIRUX_MONTHS_PER_YEAR * this.ALTIRUX_DAYS_PER_MONTH);
        const month = Math.floor(dayOfYear / this.ALTIRUX_DAYS_PER_MONTH);
        const day = (dayOfYear % this.ALTIRUX_DAYS_PER_MONTH) + 1;
        
        const hour = altriuxDate.getHours();
        const minute = altriuxDate.getMinutes();
        
        return {
            year: year + 1, // Start from year 1
            month: month + 1, // Start from month 1
            day: day,
            hour: hour,
            minute: minute,
            monthName: this.monthNames[month],
            formatted: `${this.monthNames[month]} ${day}, Año ${year + 1} - ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        };
    }
    
    getTimeUntilNextDay() {
        const now = new Date();
        const realTimeElapsed = now - this.GENESIS_DATE;
        const altriuxTimeElapsed = realTimeElapsed * this.REAL_TO_ALTRIUX_RATIO;
        
        const nextDayStart = Math.ceil(altriuxTimeElapsed / (1000 * 60 * 60 * 24)) * (1000 * 60 * 60 * 24);
        const timeUntilNextDay = nextDayStart - altriuxTimeElapsed;
        
        return Math.floor(timeUntilNextDay / (1000 * 60)); // Return minutes
    }
}

// ========================================
// ALTRIUX TRIBAL - GAME LOGIC
// Fork de Renaissance Kingdoms con mecánicas Web3
// ========================================

class AltriuxGame {
    constructor() {
        this.currentView = 'village';
        this.playerData = null;
        this.buildings = [];
        this.troops = [];
        this.mapTiles = [];
        this.inventory = [];
        this.marketItems = [];
        this.timeSystem = new AltriuxTimeSystem();
        
        this.init();
    }
    
    init() {
        this.loadGameData();
        this.setupEventListeners();
        this.renderCurrentView();
        this.startResourceGeneration();
        
        console.log('Altriux Tribal initialized');
    }
    
    loadGameData() {
        // Load from gameManager or create default
        if (window.gameManager) {
            this.playerData = window.gameManager.playerData;
        } else {
            this.playerData = this.getDefaultPlayerData();
        }
        
        this.buildings = this.getDefaultBuildings();
        this.troops = this.getDefaultTroops();
        this.mapTiles = this.generateMap();
        this.inventory = this.getDefaultInventory();
        this.marketItems = this.getDefaultMarketItems();
    }
    
    getDefaultPlayerData() {
        return {
            name: 'Tribu Principal',
            level: 1,
            experience: 0,
            drariux: 100,
            resources: {
                wood: 50,
                stone: 30,
                food: 100,
                gold: 20
            }
        };
    }
    
    getDefaultBuildings() {
        return [
            {
                id: 'town_hall',
                name: 'Ayuntamiento',
                icon: 'fas fa-building',
                level: 1,
                maxLevel: 10,
                description: 'El corazón de tu aldea',
                costs: { wood: 100, stone: 50, gold: 10 },
                effects: { population: 10, happiness: 5 },
                position: { x: 0, y: 0 }
            },
            {
                id: 'lumber_mill',
                name: 'Aserradero',
                icon: 'fas fa-tree',
                level: 1,
                maxLevel: 5,
                description: 'Produce madera',
                costs: { wood: 30, stone: 20 },
                effects: { woodProduction: 5 },
                position: { x: 1, y: 0 }
            },
            {
                id: 'quarry',
                name: 'Cantera',
                icon: 'fas fa-mountain',
                level: 1,
                maxLevel: 5,
                description: 'Extrae piedra',
                costs: { wood: 40, stone: 10 },
                effects: { stoneProduction: 4 },
                position: { x: 0, y: 1 }
            },
            {
                id: 'farm',
                name: 'Granja',
                icon: 'fas fa-seedling',
                level: 1,
                maxLevel: 5,
                description: 'Produce comida',
                costs: { wood: 20, stone: 10 },
                effects: { foodProduction: 8 },
                position: { x: 1, y: 1 }
            },
            {
                id: 'barracks',
                name: 'Cuartel',
                icon: 'fas fa-shield-alt',
                level: 0,
                maxLevel: 5,
                description: 'Entrena tropas',
                costs: { wood: 80, stone: 60, gold: 15 },
                effects: { troopCapacity: 10 },
                position: { x: 2, y: 0 }
            },
            {
                id: 'market',
                name: 'Mercado',
                icon: 'fas fa-store',
                level: 0,
                maxLevel: 3,
                description: 'Comercia recursos',
                costs: { wood: 60, stone: 40, gold: 20 },
                effects: { tradeBonus: 0.1 },
                position: { x: 2, y: 1 }
            }
        ];
    }
    
    getDefaultTroops() {
        return [
            {
                id: 'warrior',
                name: 'Guerrero',
                icon: 'fas fa-user-ninja',
                attack: 10,
                defense: 8,
                health: 100,
                cost: { food: 10, gold: 5 },
                trainingTime: 30 // seconds
            },
            {
                id: 'archer',
                name: 'Arquero',
                icon: 'fas fa-bow-arrow',
                attack: 15,
                defense: 5,
                health: 80,
                cost: { food: 8, gold: 8 },
                trainingTime: 45
            },
            {
                id: 'shaman',
                name: 'Chamán',
                icon: 'fas fa-magic',
                attack: 8,
                defense: 12,
                health: 120,
                cost: { food: 15, gold: 10, drariux: 1 },
                trainingTime: 60
            }
        ];
    }
    
    generateMap() {
        const tiles = [];
        for (let y = 0; y < 10; y++) {
            for (let x = 0; x < 10; x++) {
                const rand = Math.random();
                let type = 'empty';
                let icon = '';
                
                if (x === 5 && y === 5) {
                    type = 'player';
                    icon = '👑';
                } else if (rand < 0.1) {
                    type = 'resource';
                    icon = '🌳';
                } else if (rand < 0.15) {
                    type = 'enemy';
                    icon = '👹';
                } else if (rand < 0.2) {
                    type = 'neutral';
                    icon = '🏘️';
                }
                
                tiles.push({
                    x,
                    y,
                    type,
                    icon,
                    discovered: type === 'player'
                });
            }
        }
        return tiles;
    }
    
    getDefaultInventory() {
        return [
            { id: 'wood_axe', name: 'Hacha de Madera', icon: 'fas fa-axe', count: 1, type: 'tool' },
            { id: 'stone_pick', name: 'Pico de Piedra', icon: 'fas fa-hammer', count: 1, type: 'tool' },
            { id: 'tribal_artifact', name: 'Artefacto Tribal', icon: 'fas fa-gem', count: 1, type: 'special' }
        ];
    }
    
    getDefaultMarketItems() {
        return [
            { id: 'wood_bundle', name: 'Paquete de Madera', icon: 'fas fa-tree', price: 5, amount: 50, type: 'resource' },
            { id: 'stone_bundle', name: 'Paquete de Piedra', icon: 'fas fa-mountain', price: 8, amount: 30, type: 'resource' },
            { id: 'food_bundle', name: 'Paquete de Comida', icon: 'fas fa-apple-alt', price: 3, amount: 100, type: 'resource' },
            { id: 'gold_bundle', name: 'Paquete de Oro', icon: 'fas fa-coins', price: 15, amount: 20, type: 'resource' }
        ];
    }
    
    setupEventListeners() {
        // Navigation buttons
        document.getElementById('mapBtn').addEventListener('click', () => this.switchView('map'));
        document.getElementById('inventoryBtn').addEventListener('click', () => this.switchView('inventory'));
        document.getElementById('marketBtn').addEventListener('click', () => this.switchView('market'));
        
        // Village actions
        document.getElementById('gatherBtn').addEventListener('click', () => this.gatherResources());
        document.getElementById('buildBtn').addEventListener('click', () => this.showBuildModal());
        document.getElementById('trainBtn').addEventListener('click', () => this.showTrainModal());
        
        // Resource panel
        document.getElementById('buyDrariuxBtn').addEventListener('click', () => this.showBuyDrariuxModal());
        
        // Modal close buttons
        document.getElementById('closeBuildModal').addEventListener('click', () => this.hideModal('buildModal'));
        document.getElementById('closeTrainModal').addEventListener('click', () => this.hideModal('trainModal'));
        document.getElementById('closeBuyDrariuxModal').addEventListener('click', () => this.hideModal('buyDrariuxModal'));
        
        // Buy Drariux modal
        document.getElementById('drariuxAmountInput').addEventListener('input', (e) => {
            this.updateDrariuxCost(parseInt(e.target.value) || 0);
        });
        
        document.getElementById('confirmBuyDrariux').addEventListener('click', () => this.buyDrariux());
    }
    
    switchView(viewName) {
        // Hide all views
        document.querySelectorAll('.game-view > div').forEach(view => {
            view.classList.add('hidden');
        });
        
        // Show selected view
        document.getElementById(viewName + 'View').classList.remove('hidden');
        this.currentView = viewName;
        
        // Render view content
        this.renderCurrentView();
    }
    
    renderCurrentView() {
        switch (this.currentView) {
            case 'village':
                this.renderVillageView();
                break;
            case 'map':
                this.renderMapView();
                break;
            case 'inventory':
                this.renderInventoryView();
                break;
            case 'market':
                this.renderMarketView();
                break;
        }
    }
    
    renderVillageView() {
        const grid = document.getElementById('buildingsGrid');
        grid.innerHTML = '';
        
        // Create a 3x3 grid for buildings
        for (let y = 0; y < 3; y++) {
            for (let x = 0; x < 3; x++) {
                const building = this.buildings.find(b => b.position.x === x && b.position.y === y);
                const cell = document.createElement('div');
                cell.className = 'building-card';
                
                if (building && building.level > 0) {
                    cell.innerHTML = `
                        <div class="building-icon">
                            <i class="${building.icon}"></i>
                        </div>
                        <div class="building-name">${building.name}</div>
                        <div class="building-level">Nivel ${building.level}</div>
                        <button class="building-upgrade" onclick="altriuxGame.upgradeBuilding('${building.id}')">
                            <i class="fas fa-arrow-up"></i>
                        </button>
                    `;
                } else if (building) {
                    // Building available but not built
                    cell.innerHTML = `
                        <div class="building-icon" style="opacity: 0.3;">
                            <i class="${building.icon}"></i>
                        </div>
                        <div class="building-name">${building.name}</div>
                        <div class="building-level">No construido</div>
                    `;
                    cell.style.opacity = '0.6';
                    cell.addEventListener('click', () => this.buildBuilding(building.id));
                } else {
                    // Empty slot
                    cell.innerHTML = `
                        <div class="building-icon" style="opacity: 0.1;">
                            <i class="fas fa-plus"></i>
                        </div>
                        <div class="building-name">Espacio Vacío</div>
                    `;
                }
                
                grid.appendChild(cell);
            }
        }
    }
    
    renderMapView() {
        const mapGrid = document.getElementById('mapGrid');
        mapGrid.innerHTML = '';
        
        this.mapTiles.forEach(tile => {
            const tileElement = document.createElement('div');
            tileElement.className = `map-tile ${tile.type}`;
            tileElement.textContent = tile.discovered ? tile.icon : '❓';
            tileElement.title = `X: ${tile.x}, Y: ${tile.y}`;
            
            tileElement.addEventListener('click', () => this.exploreTile(tile.x, tile.y));
            
            mapGrid.appendChild(tileElement);
        });
    }
    
    renderInventoryView() {
        const grid = document.getElementById('inventoryGrid');
        grid.innerHTML = '';
        
        this.inventory.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'inventory-item';
            itemElement.innerHTML = `
                <div class="inventory-item-icon">
                    <i class="${item.icon}"></i>
                </div>
                <div class="inventory-item-name">${item.name}</div>
                <div class="inventory-item-count">x${item.count}</div>
            `;
            
            itemElement.addEventListener('click', () => this.useItem(item.id));
            
            grid.appendChild(itemElement);
        });
    }
    
    renderMarketView() {
        const content = document.getElementById('marketContent');
        content.innerHTML = `
            <div class="market-items-grid">
                ${this.marketItems.map(item => `
                    <div class="market-item-card">
                        <div class="market-item-icon">
                            <i class="${item.icon}"></i>
                        </div>
                        <div class="market-item-info">
                            <h4>${item.name}</h4>
                            <p>${item.amount} unidades</p>
                            <div class="market-item-price">
                                <span class="text-orange">${item.price} DRARIUX</span>
                            </div>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="altriuxGame.buyMarketItem('${item.id}')">
                            Comprar
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    updateResourceDisplay() {
        // Update all resource displays
        document.getElementById('playerLevel').textContent = this.playerData.level;
        document.getElementById('playerExp').textContent = `${this.playerData.experience}/${this.playerData.level * 100}`;
        document.getElementById('woodAmount').textContent = this.playerData.resources.wood;
        document.getElementById('stoneAmount').textContent = this.playerData.resources.stone;
        document.getElementById('foodAmount').textContent = this.playerData.resources.food;
        document.getElementById('goldAmount').textContent = this.playerData.resources.gold;
        document.getElementById('drariuxAmount').textContent = this.playerData.drariux;
        
        // Update player name
        document.getElementById('playerName').textContent = this.playerData.name;
    }
    
    gatherResources() {
        const woodGain = this.buildings.find(b => b.id === 'lumber_mill')?.level * 2 || 2;
        const stoneGain = this.buildings.find(b => b.id === 'quarry')?.level * 1 || 1;
        const foodGain = this.buildings.find(b => b.id === 'farm')?.level * 3 || 3;
        
        this.playerData.resources.wood += woodGain;
        this.playerData.resources.stone += stoneGain;
        this.playerData.resources.food += foodGain;
        
        // Add experience
        const expGain = 5;
        const leveledUp = this.addExperience(expGain);
        
        this.updateResourceDisplay();
        this.saveGameData();
        
        this.addEvent('Recolectaste recursos', `+${woodGain} madera, +${stoneGain} piedra, +${foodGain} comida`);
        
        if (leveledUp) {
            this.addEvent('¡Subiste de nivel!', `Ahora eres nivel ${this.playerData.level}`);
        }
        
        // Show notification
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`Recursos recolectados (+${expGain} EXP)`, 'success');
        }
    }
    
    buildBuilding(buildingId) {
        const building = this.buildings.find(b => b.id === buildingId);
        if (!building || building.level > 0) return;
        
        // Check resources
        const canAfford = this.checkResources(building.costs);
        if (!canAfford) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Recursos insuficientes', 'error');
            }
            return;
        }
        
        // Deduct resources
        this.spendResources(building.costs);
        
        // Build the building
        building.level = 1;
        
        this.updateResourceDisplay();
        this.renderVillageView();
        this.saveGameData();
        
        this.addEvent('Construcción completada', `${building.name} ha sido construido`);
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`${building.name} construido`, 'success');
        }
    }
    
    upgradeBuilding(buildingId) {
        const building = this.buildings.find(b => b.id === buildingId);
        if (!building || building.level >= building.maxLevel) return;
        
        // Calculate upgrade cost (increase by 50% per level)
        const upgradeCosts = {};
        Object.keys(building.costs).forEach(resource => {
            upgradeCosts[resource] = Math.floor(building.costs[resource] * Math.pow(1.5, building.level));
        });
        
        const canAfford = this.checkResources(upgradeCosts);
        if (!canAfford) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Recursos insuficientes para mejorar', 'error');
            }
            return;
        }
        
        this.spendResources(upgradeCosts);
        building.level++;
        
        this.updateResourceDisplay();
        this.renderVillageView();
        this.saveGameData();
        
        this.addEvent('Mejora completada', `${building.name} mejorado a nivel ${building.level}`);
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`${building.name} mejorado a nivel ${building.level}`, 'success');
        }
    }
    
    checkResources(costs) {
        return Object.keys(costs).every(resource => {
            if (resource === 'drariux') {
                return this.playerData.drariux >= costs[resource];
            }
            return this.playerData.resources[resource] >= costs[resource];
        });
    }
    
    spendResources(costs) {
        Object.keys(costs).forEach(resource => {
            if (resource === 'drariux') {
                this.playerData.drariux -= costs[resource];
            } else {
                this.playerData.resources[resource] -= costs[resource];
            }
        });
    }
    
    exploreTile(x, y) {
        const tile = this.mapTiles.find(t => t.x === x && t.y === y);
        if (!tile || tile.discovered) return;
        
        // Cost to explore
        const exploreCost = { food: 5 };
        if (!this.checkResources(exploreCost)) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Necesitas más comida para explorar', 'error');
            }
            return;
        }
        
        this.spendResources(exploreCost);
        tile.discovered = true;
        
        // Rewards based on tile type
        let rewardText = '';
        if (tile.type === 'resource') {
            this.playerData.resources.wood += 20;
            this.playerData.resources.stone += 10;
            rewardText = 'Encontraste recursos: +20 madera, +10 piedra';
        } else if (tile.type === 'enemy') {
            // Battle simulation
            const won = Math.random() > 0.5;
            if (won) {
                this.playerData.drariux += 5;
                rewardText = '¡Victoria en batalla! +5 DRARIUX';
            } else {
                this.playerData.resources.food -= 10;
                rewardText = 'Derrota en batalla: -10 comida';
            }
        }
        
        this.updateResourceDisplay();
        this.renderMapView();
        this.saveGameData();
        
        this.addEvent('Exploración completada', `Descubriste ${tile.type} en (${x}, ${y}). ${rewardText}`);
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Territorio explorado', 'success');
        }
    }
    
    addExperience(amount) {
        this.playerData.experience += amount;
        
        const expNeeded = this.playerData.level * 100;
        if (this.playerData.experience >= expNeeded) {
            this.playerData.level++;
            this.playerData.experience -= expNeeded;
            return true; // Leveled up
        }
        
        return false;
    }
    
    addEvent(title, description) {
        const eventsList = document.getElementById('eventsList');
        const eventElement = document.createElement('div');
        eventElement.className = 'event-item';
        eventElement.innerHTML = `
            <div class="event-time">Ahora</div>
            <div class="event-text"><strong>${title}</strong> - ${description}</div>
        `;
        
        eventsList.insertBefore(eventElement, eventsList.firstChild);
        
        // Keep only last 10 events
        while (eventsList.children.length > 10) {
            eventsList.removeChild(eventsList.lastChild);
        }
    }
    
    showBuildModal() {
        const modal = document.getElementById('buildModal');
        const list = document.getElementById('buildingsList');
        
        list.innerHTML = this.buildings
            .filter(b => b.level === 0)
            .map(building => `
                <div class="building-option" onclick="altriuxGame.buildBuilding('${building.id}')">
                    <div class="building-option-header">
                        <i class="${building.icon} building-option-icon"></i>
                        <div class="building-option-name">${building.name}</div>
                    </div>
                    <div class="building-option-desc">${building.description}</div>
                    <div class="building-costs">
                        ${Object.keys(building.costs).map(resource => `
                            <div class="cost-item">
                                <i class="fas fa-${this.getResourceIcon(resource)}"></i>
                                ${building.costs[resource]} ${resource}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        
        modal.classList.add('active');
    }
    
    showTrainModal() {
        const modal = document.getElementById('trainModal');
        const list = document.getElementById('troopsList');
        
        list.innerHTML = this.troops.map(troop => `
            <div class="troop-option" onclick="altriuxGame.trainTroop('${troop.id}')">
                <div class="troop-option-header">
                    <i class="${troop.icon} troop-option-icon"></i>
                    <div class="troop-option-name">${troop.name}</div>
                </div>
                <div class="troop-stats">
                    <div class="troop-stat">
                        <span class="troop-stat-label">Ataque:</span>
                        <span class="troop-stat-value">${troop.attack}</span>
                    </div>
                    <div class="troop-stat">
                        <span class="troop-stat-label">Defensa:</span>
                        <span class="troop-stat-value">${troop.defense}</span>
                    </div>
                    <div class="troop-stat">
                        <span class="troop-stat-label">Salud:</span>
                        <span class="troop-stat-value">${troop.health}</span>
                    </div>
                    <div class="troop-stat">
                        <span class="troop-stat-label">Tiempo:</span>
                        <span class="troop-stat-value">${troop.trainingTime}s</span>
                    </div>
                </div>
                <div class="building-costs">
                    ${Object.keys(troop.cost).map(resource => `
                        <div class="cost-item">
                            <i class="fas fa-${this.getResourceIcon(resource)}"></i>
                            ${troop.cost[resource]} ${resource}
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
        
        modal.classList.add('active');
    }
    
    showBuyDrariuxModal() {
        const modal = document.getElementById('buyDrariuxModal');
        modal.classList.add('active');
    }
    
    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
    
    updateDrariuxCost(amount) {
        const rate = 0.05; // $0.05 per DRARIUX
        const totalCost = amount * rate;
        document.getElementById('totalCost').textContent = `$${totalCost.toFixed(2)}`;
    }
    
    buyDrariux() {
        const amount = parseInt(document.getElementById('drariuxAmountInput').value) || 0;
        if (amount <= 0) return;
        
        // In a real implementation, this would integrate with a payment processor
        // For now, we'll simulate a successful purchase
        this.playerData.drariux += amount;
        this.updateResourceDisplay();
        this.saveGameData();
        
        this.hideModal('buyDrariuxModal');
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`Compraste ${amount} DRARIUX`, 'success');
        }
        
        this.addEvent('Compra completada', `Adquiriste ${amount} DRARIUXCOIN`);
    }
    
    getResourceIcon(resource) {
        const icons = {
            wood: 'tree',
            stone: 'mountain',
            food: 'apple-alt',
            gold: 'coins',
            drariux: 'gem'
        };
        return icons[resource] || 'question-circle';
    }
    
    startResourceGeneration() {
        // Update Altriux time every second
        this.updateTimeDisplay();
        setInterval(() => {
            this.updateTimeDisplay();
        }, 1000);
        
        // Generate resources every 60 seconds (real time)
        // In Altriux time, this would be every 2 minutes
        setInterval(() => {
            const woodProduction = this.buildings.find(b => b.id === 'lumber_mill')?.level * 1 || 0;
            const stoneProduction = this.buildings.find(b => b.id === 'quarry')?.level * 1 || 0;
            const foodProduction = this.buildings.find(b => b.id === 'farm')?.level * 2 || 0;
            
            if (woodProduction > 0 || stoneProduction > 0 || foodProduction > 0) {
                this.playerData.resources.wood += woodProduction;
                this.playerData.resources.stone += stoneProduction;
                this.playerData.resources.food += foodProduction;
                
                this.updateResourceDisplay();
                this.saveGameData();
                
                this.addEvent('Recursos generados', `+${woodProduction} madera, +${stoneProduction} piedra, +${foodProduction} comida`);
            }
        }, 60000);
    }
    
    updateTimeDisplay() {
        const altriuxTime = this.timeSystem.getCurrentAltriuxTime();
        const timeElement = document.getElementById('altriuxTime');
        if (timeElement) {
            timeElement.textContent = altriuxTime.formatted;
        }
        
        // Update any other time displays
        const timeElements = document.querySelectorAll('.altriux-time');
        timeElements.forEach(el => {
            el.textContent = altriuxTime.formatted;
        });
    }
    
    saveGameData() {
        if (window.gameManager) {
            window.gameManager.playerData = this.playerData;
            window.gameManager.savePlayerData();
        }
        
        // Also save to localStorage directly
        localStorage.setItem('altriux_game_data', JSON.stringify({
            playerData: this.playerData,
            buildings: this.buildings,
            lastSave: Date.now()
        }));
    }
    
    trainTroop(troopId) {
        const troop = this.troops.find(t => t.id === troopId);
        if (!troop) return;
        
        // Check if barracks is built
        const barracks = this.buildings.find(b => b.id === 'barracks');
        if (!barracks || barracks.level === 0) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Necesitas construir un cuartel primero', 'error');
            }
            return;
        }
        
        // Check resources
        if (!this.checkResources(troop.cost)) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Recursos insuficientes', 'error');
            }
            return;
        }
        
        // Deduct resources and start training
 