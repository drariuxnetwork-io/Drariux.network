// ========================================
// ALTRIUX TRIBAL - LAND METADATA
// Base de datos de tierras NFT y construcciones
// ========================================

class AltriuxLandDB {
    constructor() {
        this.lands = [];
        this.constructions = [];
        this.resources = {};
        
        this.init();
    }
    
    init() {
        this.generateLandDatabase();
        this.generateConstructionHistory();
        this.setupEventListeners();
        this.loadLandStats();
        
        console.log('Altriux Land Database initialized');
    }
    
    generateLandDatabase() {
        // Generate comprehensive land database
        const landTypes = ['fertile', 'forest', 'mountain', 'plains', 'desert', 'mystical'];
        const landNames = {
            fertile: ['Valle Fértil', 'Pradera Dorada', 'Tierra Prometida', 'Jardín de Altriux'],
            forest: ['Bosque Eterno', 'Selva Virgen', 'Arboleda Sagrada', 'Frondas de Poder'],
            mountain: ['Pico del Dragón', 'Montaña Rocosa', 'Cumbre Eterna', 'Fortaleza Natural'],
            plains: ['Llanura Abierta', 'Pradera Infinita', 'Campo de Batalla', 'Tierra de Oportunidades'],
            desert: ['Desierto Ardiente', 'Mar de Arena', 'Oasis Perdido', 'Tierra de los Secos'],
            mystical: ['Tierra Mágica', 'Reino Etéreo', 'Zona de Energía', 'Corazón de Altriux']
        };
        
        let landId = 1;
        landTypes.forEach(type => {
            const names = landNames[type];
            const count = type === 'mystical' ? 23 : Math.floor(Math.random() * 100) + 50;
            
            for (let i = 1; i <= count; i++) {
                const name = names[Math.floor(Math.random() * names.length)];
                const land = {
                    id: `LAND_${landId.toString().padStart(6, '0')}`,
                    name: `${name} #${i}`,
                    type: type,
                    coordinates: {
                        x: Math.floor(Math.random() * 1000),
                        y: Math.floor(Math.random() * 1000)
                    },
                    size: Math.floor(Math.random() * 5) + 1, // 1-5 size units
                    owner: Math.random() > 0.3 ? this.generateRandomAddress() : null,
                    tokenId: `ALTRIUX_LAND_${landId.toString().padStart(6, '0')}`,
                    price: this.calculateLandPrice(type),
                    resources: this.generateResourceYield(type),
                    buildings: [],
                    discovered: Math.random() > 0.2, // 80% discovered
                    fertility: this.getFertilityBonus(type),
                    defense: this.getDefenseBonus(type),
                    specialTraits: this.generateSpecialTraits(type)
                };
                
                // Add some buildings to owned lands
                if (land.owner && Math.random() > 0.5) {
                    land.buildings = this.generateRandomBuildings();
                }
                
                this.lands.push(land);
                landId++;
            }
        });
    }
    
    generateConstructionHistory() {
        // Generate construction history
        for (let i = 1; i <= 500; i++) {
            const construction = {
                id: `CONSTRUCTION_${i.toString().padStart(6, '0')}`,
                landId: this.lands[Math.floor(Math.random() * this.lands.length)].id,
                buildingType: this.getRandomBuildingType(),
                level: Math.floor(Math.random() * 5) + 1,
                owner: this.generateRandomAddress(),
                startTime: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
                completionTime: null,
                resourcesUsed: this.generateResourceCost(),
                status: Math.random() > 0.1 ? 'completed' : 'building'
            };
            
            if (construction.status === 'completed') {
                construction.completionTime = construction.startTime + 
                    Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000); // 0-7 days
            }
            
            this.constructions.push(construction);
        }
        
        // Sort by timestamp (newest first)
        this.constructions.sort((a, b) => b.startTime - a.startTime);
    }
    
    generateResourceYield(type) {
        const yields = {
            fertile: { wood: 10, stone: 5, food: 25, gold: 2 },
            forest: { wood: 30, stone: 8, food: 15, gold: 3 },
            mountain: { wood: 5, stone: 35, food: 5, gold: 8 },
            plains: { wood: 15, stone: 10, food: 20, gold: 5 },
            desert: { wood: 8, stone: 15, food: 8, gold: 12 },
            mystical: { wood: 20, stone: 20, food: 20, gold: 20 }
        };
        
        return yields[type] || yields.plains;
    }
    
    calculateLandPrice(type) {
        const basePrices = {
            fertile: 5,
            forest: 4,
            mountain: 6,
            plains: 3,
            desert: 7,
            mystical: 25
        };
        
        const basePrice = basePrices[type] || 3;
        const randomMultiplier = 0.8 + Math.random() * 0.4; // 80% to 120%
        
        return basePrice * randomMultiplier;
    }
    
    getFertilityBonus(type) {
        const bonuses = {
            fertile: 50,
            forest: 20,
            mountain: 5,
            plains: 30,
            desert: 10,
            mystical: 40
        };
        
        return bonuses[type] || 0;
    }
    
    getDefenseBonus(type) {
        const bonuses = {
            fertile: 10,
            forest: 25,
            mountain: 60,
            plains: 15,
            desert: 20,
            mystical: 30
        };
        
        return bonuses[type] || 0;
    }
    
    generateSpecialTraits(type) {
        const traits = {
            fertile: ['Rica en nutrientes', 'Clima templado', 'Agua subterránea'],
            forest: ['Madera de calidad', 'Fauna abundante', 'Sombra natural'],
            mountain: ['Minerales preciosos', 'Vista panorámica', 'Acceso defensivo'],
            plains: ['Espacio abierto', 'Vientos favorables', 'Cultivos diversos'],
            desert: ['Recursos ocultos', 'Oasis cercano', 'Temperatura estable'],
            mystical: ['Energía mágica', 'Portal ancestral', 'Tiempo distorsionado']
        };
        
        const typeTraits = traits[type] || [];
        return typeTraits.slice(0, Math.floor(Math.random() * 2) + 1);
    }
    
    generateRandomBuildings() {
        const buildingTypes = ['town_hall', 'lumber_mill', 'quarry', 'farm', 'barracks', 'market'];
        const buildings = [];
        
        const numBuildings = Math.floor(Math.random() * 4) + 1; // 1-4 buildings
        
        for (let i = 0; i < numBuildings; i++) {
            const type = buildingTypes[Math.floor(Math.random() * buildingTypes.length)];
            const level = Math.floor(Math.random() * 3) + 1; // Level 1-3
            
            buildings.push({
                type: type,
                level: level,
                built: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)
            });
        }
        
        return buildings;
    }
    
    getRandomBuildingType() {
        const types = ['town_hall', 'lumber_mill', 'quarry', 'farm', 'barracks', 'market'];
        return types[Math.floor(Math.random() * types.length)];
    }
    
    generateResourceCost() {
        return {
            wood: Math.floor(Math.random() * 100) + 20,
            stone: Math.floor(Math.random() * 80) + 10,
            food: Math.floor(Math.random() * 50) + 5,
            gold: Math.floor(Math.random() * 20) + 2
        };
    }
    
    generateRandomAddress() {
        return '0x' + Array.from({length: 64}, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    }
    
    setupEventListeners() {
        // Filter controls
        document.getElementById('landTypeFilter')?.addEventListener('change', () => {
            this.filterLands();
        });
        
        document.getElementById('landStatusFilter')?.addEventListener('change', () => {
            this.filterLands();
        });
        
        document.getElementById('landSearch')?.addEventListener('input', () => {
            this.filterLands();
        });
    }
    
    loadLandStats() {
        // Update main stats
        document.getElementById('totalLands').textContent = this.lands.length.toLocaleString();
        document.getElementById('totalBuildings').textContent = this.constructions.length.toLocaleString();
        document.getElementById('totalOwners').textContent = new Set(this.lands.filter(l => l.owner).map(l => l.owner)).size.toLocaleString();
        
        // Render initial lists
        this.renderLandList();
        this.renderConstructionList();
    }
    
    filterLands() {
        const typeFilter = document.getElementById('landTypeFilter')?.value || 'all';
        const statusFilter = document.getElementById('landStatusFilter')?.value || 'all';
        const searchTerm = document.getElementById('landSearch')?.value.toLowerCase() || '';
        
        let filteredLands = this.lands.filter(land => {
            if (typeFilter !== 'all' && land.type !== typeFilter) return false;
            
            if (statusFilter !== 'all') {
                if (statusFilter === 'available' && land.owner) return false;
                if (statusFilter === 'owned' && !land.owner) return false;
                if (statusFilter === 'disputed' && !land.disputed) return false;
            }
            
            if (searchTerm && !land.name.toLowerCase().includes(searchTerm) && 
                !land.id.toLowerCase().includes(searchTerm)) return false;
            
            return true;
        });
        
        this.renderLandList(filteredLands);
    }
    
    renderLandList(lands = null) {
        const landList = document.getElementById('landList');
        if (!landList) return;
        
        const landsToRender = lands || this.lands.slice(0, 20); // Show first 20
        
        landList.innerHTML = landsToRender.map(land => `
            <div class="land-record">
                <div class="land-header">
                    <div class="land-id">${land.id}</div>
                    <div class="land-type ${land.type}">${land.type}</div>
                    <div class="land-status ${land.owner ? 'owned' : 'available'}">
                        ${land.owner ? 'Ocupada' : 'Disponible'}
                    </div>
                </div>
                <div class="land-info">
                    <div class="land-details">
                        <h4>${land.name}</h4>
                        <div class="land-coords">
                            X: ${land.coordinates.x}, Y: ${land.coordinates.y}
                        </div>
                        <div class="land-size">Tamaño: ${land.size} unidades</div>
                        ${land.owner ? `
                            <div class="land-owner">
                                Propietario: ${this.formatAddress(land.owner)}
                            </div>
                        ` : ''}
                    </div>
                    <div class="land-stats">
                        <div class="stat">
                            <span class="label">Precio:</span>
                            <span class="value">${land.price.toFixed(1)} DRARIUX</span>
                        </div>
                        <div class="stat">
                            <span class="label">Fertilidad:</span>
                            <span class="value">+${land.fertility}%</span>
                        </div>
                        <div class="stat">
                            <span class="label">Defensa:</span>
                            <span class="value">+${land.defense}%</span>
                        </div>
                    </div>
                    <div class="land-resources">
                        ${Object.entries(land.resources).map(([resource, amount]) => `
                            <span class="resource">${resource}: ${amount}/h</span>
                        `).join('')}
                    </div>
                    ${land.specialTraits.length > 0 ? `
                        <div class="land-traits">
                            ${land.specialTraits.map(trait => `<span class="trait">${trait}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
        
        // Add CSS for land records
        this.addLandStyles();
    }
    
    renderConstructionList() {
        const constructionList = document.getElementById('constructionList');
        if (!constructionList) return;
        
        constructionList.innerHTML = this.constructions.slice(0, 20).map(construction => `
            <div class="construction-record">
                <div class="construction-header">
                    <div class="construction-id">${construction.id}</div>
                    <div class="construction-type">${construction.buildingType}</div>
                    <div class="construction-status ${construction.status}">
                        ${construction.status === 'completed' ? 'Completada' : 'En construcción'}
                    </div>
                </div>
                <div class="construction-info">
                    <div class="construction-details">
                        <div class="construction-land">Tierra: ${construction.landId}</div>
                        <div class="construction-level">Nivel: ${construction.level}</div>
                        <div class="construction-owner">
                            Propietario: ${this.formatAddress(construction.owner)}
                        </div>
                    </div>
                    <div class="construction-resources">
                        ${Object.entries(construction.resourcesUsed).map(([resource, amount]) => `
                            <span class="resource">${resource}: ${amount}</span>
                        `).join('')}
                    </div>
                    <div class="construction-date">
                        Inicio: ${new Date(construction.startTime).toLocaleDateString()}
                        ${construction.completionTime ? `
                            <br>Fin: ${new Date(construction.completionTime).toLocaleDateString()}
                        ` : ''}
                    </div>
                </div>
            </div>
        `).join('');
        
        // Add CSS for construction records
        this.addConstructionStyles();
    }
    
    addLandStyles() {
        if (document.getElementById('land-styles')) return;
        
        const styleSheet = document.createElement('style');
        styleSheet.id = 'land-styles';
        styleSheet.textContent = `
            .land-record {
                background: rgba(10, 22, 40, 0.4);
                border: 1px solid rgba(255, 123, 37, 0.2);
                border-radius: var(--border-radius-sm);
                padding: 1rem;
                margin-bottom: 0.75rem;
                transition: var(--transition-fast);
            }
            
            .land-record:hover {
                border-color: var(--orange-primary);
            }
            
            .land-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .land-id {
                font-family: monospace;
                font-weight: 600;
                color: var(--orange-primary);
            }
            
            .land-type {
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .land-type.fertile {
                background: rgba(40, 167, 69, 0.2);
                color: var(--success);
            }
            
            .land-type.forest {
                background: rgba(0, 128, 0, 0.2);
                color: #008000;
            }
            
            .land-type.mountain {
                background: rgba(128, 128, 128, 0.2);
                color: #808080;
            }
            
            .land-type.plains {
                background: rgba(255, 255, 0, 0.2);
                color: #ffff00;
            }
            
            .land-type.desert {
                background: rgba(255, 165, 0, 0.2);
                color: #ffa500;
            }
            
            .land-type.mystical {
                background: rgba(138, 43, 226, 0.2);
                color: #8a2be2;
            }
            
            .land-status {
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .land-status.owned {
                background: rgba(40, 167, 69, 0.2);
                color: var(--success);
            }
            
            .land-status.available {
                background: rgba(169, 184, 200, 0.2);
                color: var(--gray-medium);
            }
            
            .land-info {
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 1rem;
            }
            
            .land-details h4 {
                color: var(--orange-primary);
                margin-bottom: 0.5rem;
            }
            
            .land-coords {
                font-family: monospace;
                font-size: 0.9rem;
                color: var(--gray-medium);
                margin-bottom: 0.25rem;
            }
            
            .land-size {
                font-size: 0.9rem;
                margin-bottom: 0.25rem;
            }
            
            .land-owner {
                font-family: monospace;
                font-size: 0.8rem;
                color: var(--orange-primary);
            }
            
            .land-stats {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .stat {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .stat .label {
                color: var(--gray-medium);
                font-size: 0.9rem;
            }
            
            .stat .value {
                font-weight: 600;
                color: var(--orange-primary);
            }
            
            .land-resources {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
                margin-bottom: 1rem;
            }
            
            .resource {
                background: rgba(255, 123, 37, 0.1);
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.8rem;
            }
            
            .land-traits {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .trait {
                background: rgba(138, 43, 226, 0.1);
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.8rem;
                border-left: 2px solid #8a2be2;
            }
            
            @media (max-width: 768px) {
                .land-info {
                    grid-template-columns: 1fr;
                }
            }
        `;
        
        document.head.appendChild(styleSheet);
    }
    
    addConstructionStyles() {
        if (document.getElementById('construction-styles')) return;
        
        const styleSheet = document.createElement('style');
        styleSheet.id = 'construction-styles';
        styleSheet.textContent = `
            .construction-record {
                background: rgba(10, 22, 40, 0.4);
                border: 1px solid rgba(255, 123, 37, 0.2);
                border-radius: var(--border-radius-sm);
                padding: 1rem;
                margin-bottom: 0.75rem;
                transition: var(--transition-fast);
            }
            
            .construction-record:hover {
                border-color: var(--orange-primary);
            }
            
            .construction-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .construction-id {
                font-family: monospace;
                font-weight: 600;
                color: var(--orange-primary);
            }
            
            .construction-type {
                font-weight: 600;
                color: var(--white);
                text-transform: capitalize;
            }
            
            .construction-status {
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .construction-status.completed {
                background: rgba(40, 167, 69, 0.2);
                color: var(--success);
            }
            
            .construction-status.building {
                background: rgba(255, 193, 7, 0.2);
                color: var(--warning);
            }
            
            .construction-info {
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 1rem;
            }
            
            .construction-details {
                display: flex;
                flex-direction: column;
                gap: 0.25rem;
            }
            
            .construction-land {
                font-family: monospace;
                font-size: 0.9rem;
                color: var(--orange-primary);
            }
            
            .construction-level {
                font-weight: 600;
            }
            
            .construction-owner {
                font-family: monospace;
                font-size: 0.8rem;
                color: var(--orange-primary);
            }
            
            .construction-resources {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
            }
            
            .resource {
                background: rgba(255, 123, 37, 0.1);
                padding: 0.25rem 0.5rem;
                border-radius: var(--border-radius-sm);
                font-size: 0.8rem;
            }
            
            .construction-date {
                font-size: 0.8rem;
                color: var(--gray-medium);
            }
            
            @media (max-width: 768px) {
                .construction-info {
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
    
    // Get land by ID
    getLand(landId) {
        return this.lands.find(l => l.id === landId);
    }
    
    // Get lands by owner
    getLandsByOwner(ownerAddress) {
        return this.lands.filter(l => l.owner === ownerAddress);
    }
    
    // Get lands by type
    getLandsByType(type) {
        return this.lands.filter(l => l.type === type);
    }
    
    // Get available lands
    getAvailableLands() {
        return this.lands.filter(l => !l.owner);
    }
    
    // Get top lands by resource yield
    getTopLandsByResource(resource, limit = 10) {
        return [...this.lands]
            .sort((a, b) => b.resources[resource] - a.resources[resource])
            .slice(0, limit);
    }
    
    // Calculate total resource production for an owner
    getTotalResourceProduction(ownerAddress) {
        const ownerLands = this.getLandsByOwner(ownerAddress);
        const totalProduction = { wood: 0, stone: 0, food: 0, gold: 0 };
        
        ownerLands.forEach(land => {
            Object.keys(land.resources).forEach(resource => {
                totalProduction[resource] += land.resources[resource];
            });
        });
        
        return totalProduction;
    }
    
    // Export land data
    exportLandData() {
        return {
            lands: this.lands,
            constructions: this.constructions,
            totalLands: this.lands.length,
            totalConstructions: this.constructions.length,
            totalOwners: new Set(this.lands.filter(l => l.owner).map(l => l.owner)).size,
            exportDate: Date.now()
        };
    }
    
    // Import land data
    importLandData(data) {
        this.lands = data.lands || [];
        this.constructions = data.constructions || [];
        
        this.loadLandStats();
        this.renderLandList();
        this.renderConstructionList();
    }
}

// Initialize land database
let landDB;

document.addEventListener('DOMContentLoaded', () => {
    landDB = new AltriuxLandDB();
    
    // Make it globally available
    window.landDB = landDB;
    
    console.log('Altriux Land Database ready');
});