// ========================================
// DRARIUX MARKETPLACE - MARKETPLACE LOGIC
// Marketplace NFT para el ecosistema Drariux
// ========================================

class DrariuxMarketplace {
    constructor() {
        this.nfts = [];
        this.filteredNFTs = [];
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.userNFTs = [];
        
        this.init();
    }
    
    init() {
        this.generateMockNFTs();
        this.setupEventListeners();
        this.applyFilters();
        this.loadUserNFTs();
        
        console.log('Drariux Marketplace initialized');
    }
    
    generateMockNFTs() {
        // Generate mock NFTs for demonstration
        const categories = ['land', 'monster', 'artifact', 'equipment'];
        const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
        const names = {
            land: ['Tierra Fértil', 'Colina Rocoso', 'Bosque Denso', 'Llanura Dorada', 'Valle Místico'],
            monster: ['Guerrero Tribal', 'Bestia de las Sombras', 'Dragón de Fuego', 'Golem de Piedra', 'Chamán Anciano'],
            artifact: ['Amuleto de Poder', 'Varita Mágica', 'Escudo Sagrado', 'Pergamino Antiguo', 'Gema del Alma'],
            equipment: ['Espada Legendaria', 'Arco de Ébano', 'Armadura de Dragón', 'Capa Invisible', 'Botas de Velocidad']
        };
        
        const descriptions = {
            land: 'Una parcela de tierra en el mundo de Altriux. Perfecta para construir tu aldea tribal.',
            monster: 'Un poderoso monstruo para usar en Jablix Arena. Cada uno tiene habilidades únicas.',
            artifact: 'Un artefacto antiguo con poderes místicos. Puede mejorar tus estadísticas en el juego.',
            equipment: 'Equipamiento especial que otorga bonificaciones únicas a tus personajes.'
        };
        
        for (let i = 1; i <= 50; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const rarity = rarities[Math.floor(Math.random() * rarities.length)];
            const name = names[category][Math.floor(Math.random() * names[category].length)];
            
            const nft = {
                id: i,
                name: `${name} #${i}`,
                category,
                rarity,
                description: descriptions[category],
                price: this.generatePrice(rarity),
                owner: this.generateRandomAddress(),
                tokenId: `DRARIUX${i.toString().padStart(4, '0')}`,
                attributes: this.generateAttributes(category, rarity),
                listed: Math.random() > 0.3, // 70% chance of being listed
                image: this.generateImage(category, i)
            };
            
            this.nfts.push(nft);
        }
    }
    
    generatePrice(rarity) {
        const basePrices = {
            common: [0.5, 2],
            uncommon: [2, 5],
            rare: [5, 15],
            epic: [15, 50],
            legendary: [50, 200],
            mythic: [200, 1000]
        };
        
        const [min, max] = basePrices[rarity];
        return Math.random() * (max - min) + min;
    }
    
    generateRandomAddress() {
        return '0x' + Array.from({length: 64}, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    }
    
    generateAttributes(category, rarity) {
        const baseAttributes = {
            land: { fertility: 10, defense: 5, resources: 8 },
            monster: { attack: 15, defense: 10, health: 100 },
            artifact: { power: 20, durability: 15, magic: 25 },
            equipment: { attack: 12, defense: 8, speed: 5 }
        };
        
        const rarityMultiplier = {
            common: 1,
            uncommon: 1.2,
            rare: 1.5,
            epic: 2,
            legendary: 3,
            mythic: 5
        };
        
        const attributes = {};
        const base = baseAttributes[category];
        const multiplier = rarityMultiplier[rarity];
        
        Object.keys(base).forEach(key => {
            attributes[key] = Math.floor(base[key] * multiplier * (0.8 + Math.random() * 0.4));
        });
        
        return attributes;
    }
    
    generateImage(category, id) {
        // Generate SVG image based on category and ID
        const colors = {
            land: ['#8B4513', '#228B22', '#32CD32', '#9ACD32'],
            monster: ['#8B0000', '#B22222', '#DC143C', '#FF6347'],
            artifact: ['#FFD700', '#FFA500', '#FF8C00', '#FF7F50'],
            equipment: ['#C0C0C0', '#A9A9A9', '#808080', '#696969']
        };
        
        const icons = {
            land: ['🏞️', '🌄', '🌳', '🏔️'],
            monster: ['👹', '🐉', '🦖', '🐲'],
            artifact: ['💎', '🏺', '🔮', '📿'],
            equipment: ['⚔️', '🛡️', '🏹', '🔱']
        };
        
        const color = colors[category][id % colors[category].length];
        const icon = icons[category][id % icons[category].length];
        
        return `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='${color}'/><text x='100' y='120' text-anchor='middle' font-size='60'>${icon}</text><text x='100' y='180' text-anchor='middle' fill='white' font-size='20' font-family='Arial'>#${id}</text></svg>`;
    }
    
    loadUserNFTs() {
        // Simulate user's NFTs (would come from wallet in real implementation)
        this.userNFTs = this.nfts.slice(0, 5).map(nft => ({
            ...nft,
            owner: window.drariuxWeb3 && window.drariuxWeb3.address || 'connected_user'
        }));
    }
    
    setupEventListeners() {
        // Search and filters
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.applyFilters();
        });
        
        document.getElementById('categoryFilter').addEventListener('change', () => {
            this.applyFilters();
        });
        
        document.getElementById('priceFilter').addEventListener('change', () => {
            this.applyFilters();
        });
        
        document.getElementById('sortFilter').addEventListener('change', () => {
            this.applyFilters();
        });
        
        // Action buttons
        document.getElementById('createListingBtn').addEventListener('click', () => {
            this.showCreateListingModal();
        });
        
        document.getElementById('myNFTsBtn').addEventListener('click', () => {
            this.showMyNFTs();
        });
        
        document.getElementById('loadMoreBtn').addEventListener('click', () => {
            this.loadMore();
        });
        
        // Modal events
        document.getElementById('closeNFTModal').addEventListener('click', () => {
            this.hideNFTModal();
        });
        
        document.getElementById('closeCreateModal').addEventListener('click', () => {
            this.hideCreateListingModal();
        });
        
        document.getElementById('cancelCreateBtn').addEventListener('click', () => {
            this.hideCreateListingModal();
        });
        
        document.getElementById('confirmCreateBtn').addEventListener('click', () => {
            this.createListing();
        });
        
        // Sale type change
        document.getElementById('saleType').addEventListener('change', (e) => {
            const auctionGroup = document.getElementById('auctionDurationGroup');
            if (e.target.value === 'auction') {
                auctionGroup.style.display = 'block';
            } else {
                auctionGroup.style.display = 'none';
            }
        });
    }
    
    applyFilters() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        const priceFilter = document.getElementById('priceFilter').value;
        const sortFilter = document.getElementById('sortFilter').value;
        
        // Filter NFTs
        this.filteredNFTs = this.nfts.filter(nft => {
            // Search filter
            if (searchTerm && !nft.name.toLowerCase().includes(searchTerm) && 
                !nft.description.toLowerCase().includes(searchTerm)) {
                return false;
            }
            
            // Category filter
            if (categoryFilter !== 'all' && nft.category !== categoryFilter) {
                return false;
            }
            
            // Price filter
            if (priceFilter !== 'all') {
                const [min, max] = priceFilter.split('-').map(p => p === '+' ? Infinity : parseFloat(p));
                if (nft.price < min || (max !== undefined && nft.price > max)) {
                    return false;
                }
            }
            
            // Only show listed NFTs
            return nft.listed;
        });
        
        // Sort NFTs
        this.sortNFTs(sortFilter);
        
        // Reset pagination
        this.currentPage = 1;
        
        // Render
        this.renderNFTs();
    }
    
    sortNFTs(sortType) {
        switch (sortType) {
            case 'price-low':
                this.filteredNFTs.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                this.filteredNFTs.sort((a, b) => b.price - a.price);
                break;
            case 'rarity':
                const rarityOrder = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5, mythic: 6 };
                this.filteredNFTs.sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
                break;
            case 'recent':
            default:
                this.filteredNFTs.sort((a, b) => b.id - a.id);
                break;
        }
    }
    
    renderNFTs() {
        const grid = document.getElementById('nftGrid');
        const startIndex = 0;
        const endIndex = this.currentPage * this.itemsPerPage;
        const nftsToShow = this.filteredNFTs.slice(startIndex, endIndex);
        
        grid.innerHTML = nftsToShow.map(nft => this.renderNFTCard(nft)).join('');
        
        // Update load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (endIndex >= this.filteredNFTs.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
        }
        
        // Add click events to NFT cards
        grid.querySelectorAll('.nft-card').forEach((card, index) => {
            card.addEventListener('click', () => {
                this.showNFTModal(nftsToShow[index]);
            });
        });
    }
    
    renderNFTCard(nft) {
        const attributes = Object.entries(nft.attributes).slice(0, 4);
        
        return `
            <div class="nft-card" data-nft-id="${nft.id}">
                <div class="nft-image">
                    <img src="${nft.image}" alt="${nft.name}">
                    <div class="nft-rarity ${nft.rarity}">${nft.rarity}</div>
                </div>
                <div class="nft-content">
                    <div class="nft-header">
                        <div class="nft-info">
                            <h3>${nft.name}</h3>
                            <div class="nft-category">${this.getCategoryName(nft.category)}</div>
                        </div>
                        <div class="nft-id">#${nft.tokenId}</div>
                    </div>
                    
                    <div class="nft-description">${nft.description.substring(0, 100)}${nft.description.length > 100 ? '...' : ''}</div>
                    
                    <div class="nft-stats">
                        ${attributes.map(([key, value]) => `
                            <div class="nft-stat">
                                <span class="nft-stat-label">${key}:</span>
                                <span class="nft-stat-value">${value}</span>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="nft-footer">
                        <div class="nft-price">
                            <i class="fas fa-gem"></i>
                            <span>${nft.price.toFixed(1)} DRARIUX</span>
                        </div>
                        <div class="nft-actions">
                            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); marketplace.buyNFT('${nft.id}')">
                                <i class="fas fa-shopping-cart"></i>
                                Comprar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    getCategoryName(category) {
        const names = {
            land: 'Tierra',
            monster: 'Monstruo',
            artifact: 'Artefacto',
            equipment: 'Equipamiento'
        };
        return names[category] || category;
    }
    
    loadMore() {
        this.currentPage++;
        this.renderNFTs();
    }
    
    showNFTModal(nft) {
        const modal = document.getElementById('nftDetailModal');
        const title = document.getElementById('nftModalTitle');
        const content = document.getElementById('nftDetailContent');
        
        title.textContent = nft.name;
        
        const attributes = Object.entries(nft.attributes).map(([key, value]) => `
            <div class="nft-attribute">
                <span class="nft-attribute-label">${key}:</span>
                <span class="nft-attribute-value">${value}</span>
            </div>
        `).join('');
        
        content.innerHTML = `
            <div class="nft-detail-image">
                <img src="${nft.image}" alt="${nft.name}">
            </div>
            <div class="nft-detail-info">
                <div class="nft-rarity ${nft.rarity}" style="display: inline-block; margin-bottom: 1rem;">${nft.rarity}</div>
                
                <h4>Descripción</h4>
                <p>${nft.description}</p>
                
                <h4>Atributos</h4>
                <div class="nft-attributes">
                    ${attributes}
                </div>
                
                <h4>Información del Propietario</h4>
                <p><strong>Propietario:</strong> ${nft.owner.substring(0, 10)}...${nft.owner.substring(54)}</p>
                <p><strong>Token ID:</strong> ${nft.tokenId}</p>
                <p><strong>Categoría:</strong> ${this.getCategoryName(nft.category)}</p>
                
                <h4>Precio</h4>
                <div style="font-size: 1.5rem; font-weight: 700; color: var(--orange-primary); margin-bottom: 1rem;">
                    <i class="fas fa-gem"></i> ${nft.price.toFixed(1)} DRARIUX
                </div>
                
                <div class="nft-actions-detailed">
                    <button class="btn btn-primary" onclick="marketplace.buyNFT('${nft.id}')">
                        <i class="fas fa-shopping-cart"></i>
                        Comprar Ahora
                    </button>
                    <button class="btn btn-secondary" onclick="marketplace.makeOffer('${nft.id}')">
                        <i class="fas fa-hand-holding-usd"></i>
                        Hacer Oferta
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.add('active');
    }
    
    hideNFTModal() {
        document.getElementById('nftDetailModal').classList.remove('active');
    }
    
    showCreateListingModal() {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor conecta tu wallet primero', 'error');
            }
            return;
        }
        
        const modal = document.getElementById('createListingModal');
        const nftSelect = document.getElementById('nftSelect');
        
        // Populate user's NFTs
        nftSelect.innerHTML = '<option value="">Selecciona un NFT de tu inventario</option>' +
            this.userNFTs.map(nft => `
                <option value="${nft.id}">${nft.name} - ${nft.category}</option>
            `).join('');
        
        modal.classList.add('active');
    }
    
    hideCreateListingModal() {
        document.getElementById('createListingModal').classList.remove('active');
        
        // Reset form
        document.getElementById('nftSelect').value = '';
        document.getElementById('listingPrice').value = '';
        document.getElementById('saleType').value = 'fixed';
        document.getElementById('auctionDurationGroup').style.display = 'none';
    }
    
    createListing() {
        const nftId = document.getElementById('nftSelect').value;
        const price = parseFloat(document.getElementById('listingPrice').value);
        const saleType = document.getElementById('saleType').value;
        
        if (!nftId || !price || price <= 0) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor completa todos los campos', 'error');
            }
            return;
        }
        
        // Simulate listing creation
        const nft = this.userNFTs.find(n => n.id == nftId);
        if (nft) {
            nft.listed = true;
            nft.price = price;
            
            // Add to marketplace
            this.nfts.push({ ...nft, id: this.nfts.length + 1 });
            
            this.hideCreateListingModal();
            this.applyFilters();
            
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification(`${nft.name} listado exitosamente`, 'success');
            }
        }
    }
    
    showMyNFTs() {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor conecta tu wallet primero', 'error');
            }
            return;
        }
        
        // Show only user's NFTs
        this.filteredNFTs = this.userNFTs;
        this.renderNFTs();
        
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification(`Mostrando ${this.userNFTs.length} NFTs`, 'info');
        }
    }
    
    buyNFT(nftId) {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor conecta tu wallet primero', 'error');
            }
            return;
        }
        
        const nft = this.nfts.find(n => n.id == nftId);
        if (!nft) return;
        
        // Check if user has enough DRARIUX
        // In real implementation, this would check wallet balance
        if (window.drariuxWeb3 && window.gameManager) {
            const currentDrariux = window.gameManager.playerData.drariux;
            if (currentDrariux < nft.price) {
                window.drariuxWeb3.showNotification('DRARIUX insuficiente', 'error');
                return;
            }
            
            // Simulate purchase
            window.gameManager.playerData.drariux -= nft.price;
            window.gameManager.savePlayerData();
            
            // Remove from marketplace
            nft.listed = false;
            this.applyFilters();
            
            window.drariuxWeb3.showNotification(`¡Compraste ${nft.name}!`, 'success');
            this.hideNFTModal();
        }
    }
    
    makeOffer(nftId) {
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Función de ofertas próximamente', 'info');
        }
    }
}

// Initialize marketplace when DOM is loaded
let marketplace;

document.addEventListener('DOMContentLoaded', () => {
    // Wait for main.js to load
    setTimeout(() => {
        marketplace = new DrariuxMarketplace();
        console.log('Drariux Marketplace initialized');
    }, 100);
});