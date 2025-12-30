// ========================================
// DRARIUX NETWORK - SISTEMA WEB3
// Integración con wallets SUI y funcionalidades blockchain
// Basado en documentación oficial de Sui
// ========================================

class DrariuxWeb3 {
    constructor() {
        this.wallet = null;
        this.address = null;
        this.isConnected = false;
        this.drariuxCoinType = '0xe9f2a94efddc4f29cc343b9ba36884f974d5a7cb1b724515b6741cab9b99e4b6::DrariuxCoin::DRARIUXCOIN';
        this.rpcUrl = 'https://fullnode.mainnet.sui.io';
        this.cache = new Map();
        this.cacheTimeout = 30000; // 30 segundos
        this.lastRequestTime = 0;
        this.rateLimitMs = 100; // 100ms entre requests
        
        this.init();
    }
    
    async init() {
        this.setupEventListeners();
        this.checkWalletConnection();
        this.updatePrice();
        
        // Actualizar precio cada 30 segundos
        setInterval(() => this.updatePrice(), 30000);
    }
    
    setupEventListeners() {
        // Wallet modal
        document.getElementById('walletBtn').addEventListener('click', () => {
            if (this.isConnected) {
                this.disconnectWallet();
            } else {
                this.showWalletModal();
            }
        });
        
        document.getElementById('closeWalletModal').addEventListener('click', () => {
            this.hideWalletModal();
        });
        
        // Wallet connections
        document.getElementById('connectSlush').addEventListener('click', () => {
            this.connectWallet('slush');
        });
        
        document.getElementById('connectMartian').addEventListener('click', () => {
            this.connectWallet('martian');
        });
        
        document.getElementById('connectSuiet').addEventListener('click', () => {
            this.connectWallet('suiet');
        });
        
        // Mobile menu toggle
        const navMenu = document.getElementById('navMenu');
        if (window.innerWidth <= 768) {
            // Add mobile menu functionality if needed
        }
    }
    
    showWalletModal() {
        document.getElementById('walletModal').classList.add('active');
    }
    
    hideWalletModal() {
        document.getElementById('walletModal').classList.remove('active');
    }
    
    async connectWallet(walletType) {
        try {
            let wallet;
            
            switch(walletType) {
                case 'slush':
                    wallet = window.slush;
                    break;
                case 'martian':
                    wallet = window.martian;
                    break;
                case 'suiet':
                    wallet = window.suiet;
                    break;
            }
            
            if (!wallet) {
                throw new Error(`Wallet ${walletType} no encontrada. Por favor instala la extensión.`);
            }
            
            // Connect wallet
            const connectResponse = await wallet.connect();
            const accounts = await wallet.getAccounts();
            
            if (accounts.length === 0) {
                throw new Error('No se encontraron cuentas en la wallet');
            }
            
            this.wallet = wallet;
            this.address = accounts[0];
            this.isConnected = true;
            
            this.updateWalletUI();
            this.hideWalletModal();
            
            // Show success message
            this.showNotification('Wallet conectada exitosamente', 'success');
            
            // Store connection in localStorage
            localStorage.setItem('drariux_wallet_type', walletType);
            localStorage.setItem('drariux_address', this.address);
            
        } catch (error) {
            console.error('Error connecting wallet:', error);
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }
    
    async disconnectWallet() {
        try {
            if (this.wallet && this.wallet.disconnect) {
                await this.wallet.disconnect();
            }
        } catch (error) {
            console.error('Error disconnecting wallet:', error);
        }
        
        this.wallet = null;
        this.address = null;
        this.isConnected = false;
        
        localStorage.removeItem('drariux_wallet_type');
        localStorage.removeItem('drariux_address');
        
        this.updateWalletUI();
        this.showNotification('Wallet desconectada', 'info');
    }
    
    checkWalletConnection() {
        const savedWalletType = localStorage.getItem('drariux_wallet_type');
        const savedAddress = localStorage.getItem('drariux_address');
        
        if (savedWalletType && savedAddress) {
            // Try to reconnect automatically
            setTimeout(() => {
                this.connectWallet(savedWalletType);
            }, 1000);
        }
    }
    
    updateWalletUI() {
        const walletBtn = document.getElementById('walletBtn');
        const walletText = document.getElementById('walletText');
        const walletStatus = document.getElementById('walletStatus');
        
        if (this.isConnected && this.address) {
            walletText.textContent = `${this.address.slice(0, 6)}...${this.address.slice(-4)}`;
            walletBtn.innerHTML = `
                <i class="fas fa-wallet"></i>
                <span>${walletText.textContent}</span>
            `;
            
            walletStatus.innerHTML = `
                <i class="fas fa-circle" style="color: #28a745;"></i>
                <span>Conectado: ${walletText.textContent}</span>
            `;
            walletStatus.classList.remove('disconnected');
        } else {
            walletText.textContent = 'Conectar Wallet';
            walletBtn.innerHTML = `
                <i class="fas fa-wallet"></i>
                <span>Conectar Wallet</span>
            `;
            
            walletStatus.innerHTML = `
                <i class="fas fa-circle" style="color: #dc3545;"></i>
                <span>Wallet desconectada</span>
            `;
            walletStatus.classList.add('disconnected');
        }
    }
    
    async getDRARIUXBalance() {
        if (!this.wallet || !this.address) return '0';
        
        const cacheKey = `balance_${this.address}`;
        const cached = this.cache.get(cacheKey);
        
        // Check cache
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.value;
        }
        
        // Rate limiting
        const now = Date.now();
        if (now - this.lastRequestTime < this.rateLimitMs) {
            await new Promise(resolve => setTimeout(resolve, this.rateLimitMs - (now - this.lastRequestTime)));
        }
        this.lastRequestTime = Date.now();
        
        try {
            let balance;
            
            // Try wallet's getBalance method first
            if (this.wallet.getBalance) {
                balance = await this.wallet.getBalance(this.address, this.drariuxCoinType);
            } else {
                // Fallback: fetch from blockchain directly
                balance = await this.getBalanceFromBlockchain();
            }
            
            const balanceStr = balance.toString();
            
            // Cache the result
            this.cache.set(cacheKey, {
                value: balanceStr,
                timestamp: Date.now()
            });
            
            return balanceStr;
        } catch (error) {
            console.error('Error getting balance:', error);
            return '0';
        }
    }
    
    async getBalanceFromBlockchain() {
        try {
            // Fetch balance using Sui RPC
            const response = await fetch(this.rpcUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'suix_getBalance',
                    params: [
                        this.address,
                        this.drariuxCoinType
                    ]
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch balance');
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error.message);
            }
            
            return data.result?.totalBalance || '0';
        } catch (error) {
            console.error('Error fetching balance from blockchain:', error);
            return '0';
        }
    }
    
    async transferDRARIUX(toAddress, amount) {
        if (!this.wallet || !this.address) {
            throw new Error('Wallet no conectada');
        }
        
        if (!isValidSuiAddress(toAddress)) {
            throw new Error('Dirección SUI inválida');
        }
        
        try {
            // Get coin objects for the amount
            const coins = await this.getDRARIUXCoins();
            if (!coins || coins.length === 0) {
                throw new Error('No tienes suficientes DRARIUX');
            }
            
            // Build transaction
            const tx = new window.SUI.TransactionBlock();
            
            // Use the first coin or merge coins if needed
            let coinToTransfer;
            if (coins.length === 1) {
                coinToTransfer = coins[0].coinObjectId;
            } else {
                // Merge coins
                const primaryCoin = coins[0].coinObjectId;
                const coinsToMerge = coins.slice(1).map(c => c.coinObjectId);
                tx.mergeCoins(primaryCoin, coinsToMerge);
                coinToTransfer = primaryCoin;
            }
            
            // Split the exact amount if coin is larger
            const coinObject = tx.object(coinToTransfer);
            const splitCoin = tx.splitCoins(coinObject, [tx.pure(amount)]);
            tx.transferObjects([splitCoin], tx.pure(toAddress));
            
            // Execute transaction
            const result = await this.wallet.signAndExecuteTransactionBlock({
                transactionBlock: tx,
                options: {
                    showEffects: true,
                    showEvents: true,
                },
            });
            
            if (result.effects?.status?.status !== 'success') {
                throw new Error('Transacción fallida: ' + (result.effects?.status?.error || 'Error desconocido'));
            }
            
            this.showNotification(`Transacción exitosa: ${result.digest?.slice(0, 8)}...`, 'success');
            return result;
            
        } catch (error) {
            console.error('Error transferring DRARIUX:', error);
            this.showNotification(`Error en transferencia: ${error.message}`, 'error');
            throw error;
        }
    }
    
    async getDRARIUXCoins() {
        if (!this.wallet || !this.address) return [];
        
        try {
            // This would need to be implemented based on the wallet's API
            // For now, return mock data - in real implementation, fetch from blockchain
            return [{ coinObjectId: '0x1234...', balance: 1000 }];
        } catch (error) {
            console.error('Error getting DRARIUX coins:', error);
            return [];
        }
    }
    
    async updatePrice() {
        try {
            const price = await this.getDRARIUXPrice();
            document.getElementById('drariuxPrice').textContent = `$${price}`;
        } catch (error) {
            console.error('Error updating price:', error);
            document.getElementById('drariuxPrice').textContent = `$0.0000`;
        }
    }
    
    async getDRARIUXPrice() {
        const cacheKey = 'drariux_price';
        const cached = this.cache.get(cacheKey);
        
        // Check cache
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.value;
        }
        
        // Rate limiting
        const now = Date.now();
        if (now - this.lastRequestTime < this.rateLimitMs) {
            await new Promise(resolve => setTimeout(resolve, this.rateLimitMs - (now - this.lastRequestTime)));
        }
        this.lastRequestTime = Date.now();
        
        try {
            // Fetch real price from Suivision API
            const response = await fetch(`https://suivision.xyz/api/coins/coin-info/${this.drariuxCoinType}`);
            
            if (!response.ok) {
                // Fallback to Cetus DEX API
                return await this.getPriceFromCetus();
            }
            
            const data = await response.json();
            const price = data.price || data.usd_price || 0;
            
            // Cache the result
            this.cache.set(cacheKey, {
                value: parseFloat(price).toFixed(4),
                timestamp: Date.now()
            });
            
            return parseFloat(price).toFixed(4);
        } catch (error) {
            console.error('Error fetching from Suivision:', error);
            // Fallback to Cetus
            return await this.getPriceFromCetus();
        }
    }
    
    async getPriceFromCetus() {
        try {
            const response = await fetch('https://api-sui.cetus.zone/v2/sui/swap/pools', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    coin_type_a: this.drariuxCoinType,
                    coin_type_b: '0x2::sui::SUI'
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch from Cetus');
            }
            
            const data = await response.json();
            
            if (data.pools && data.pools.length > 0) {
                const pool = data.pools[0];
                const price = parseFloat(pool.current_price || pool.price || 0);
                return price.toFixed(4);
            }
            
            return '0.0000';
        } catch (error) {
            console.error('Error fetching from Cetus:', error);
            return '0.0000';
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 5000);
    }
    
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || icons.info;
    }
    
    getNotificationColor(type) {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        return colors[type] || colors.info;
    }
}

// ========================================
// GAME DATA MANAGER
// ========================================
class GameDataManager {
    constructor() {
        this.playerData = this.loadPlayerData();
        this.gameState = this.loadGameState();
    }
    
    loadPlayerData() {
        const saved = localStorage.getItem('drariux_player_data');
        if (saved) {
            return JSON.parse(saved);
        }
        
        // Default player data
        return {
            level: 1,
            experience: 0,
            drariux: 100,
            resources: {
                wood: 50,
                stone: 30,
                food: 100,
                gold: 20
            },
            buildings: [
                { id: 'town_hall', level: 1, name: 'Ayuntamiento' },
                { id: 'lumber_mill', level: 1, name: 'Aserradero' },
                { id: 'farm', level: 1, name: 'Granja' }
            ],
            troops: [],
            lands: []
        };
    }
    
    loadGameState() {
        const saved = localStorage.getItem('drariux_game_state');
        if (saved) {
            return JSON.parse(saved);
        }
        
        return {
            lastUpdate: Date.now(),
            isPlaying: false,
            currentGame: null
        };
    }
    
    savePlayerData() {
        localStorage.setItem('drariux_player_data', JSON.stringify(this.playerData));
    }
    
    saveGameState() {
        localStorage.setItem('drariux_game_state', JSON.stringify(this.gameState));
    }
    
    updateResource(resource, amount) {
        if (this.playerData.resources[resource] !== undefined) {
            this.playerData.resources[resource] += amount;
            this.savePlayerData();
            return true;
        }
        return false;
    }
    
    spendDrariux(amount) {
        if (this.playerData.drariux >= amount) {
            this.playerData.drariux -= amount;
            this.savePlayerData();
            return true;
        }
        return false;
    }
    
    addExperience(amount) {
        this.playerData.experience += amount;
        
        // Level up logic (simplified)
        const expNeeded = this.playerData.level * 100;
        if (this.playerData.experience >= expNeeded) {
            this.playerData.level++;
            this.playerData.experience -= expNeeded;
            return true; // Level up occurred
        }
        
        this.savePlayerData();
        return false;
    }
}

// ========================================
// INITIALIZATION
// ========================================
let web3Manager;
let gameManager;

document.addEventListener('DOMContentLoaded', () => {
    web3Manager = new DrariuxWeb3();
    gameManager = new GameDataManager();
    
    // Global functions for other pages
    window.drariuxWeb3 = web3Manager;
    window.gameManager = gameManager;
    
    console.log('Drariux Network initialized successfully');
});

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Format address for display
function formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Shorten large numbers
function shortenNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Validate SUI address
function isValidSuiAddress(address) {
    return /^0x[a-fA-F0-9]{64}$/.test(address);
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        web3Manager.showNotification('Copiado al portapapeles', 'success');
    } catch (err) {
        console.error('Failed to copy text: ', err);
    }
}