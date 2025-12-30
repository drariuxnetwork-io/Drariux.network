// ========================================
// DRARIUX NETWORK - SISTEMA WEB3 MEJORADO
// Implementación según documentación oficial de SUI
// https://docs.sui.io/
// ========================================

class DrariuxWeb3 {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.address = null;
        this.isConnected = false;
        
        // SUI Configuration según documentación oficial
        this.RPC_URL = 'https://fullnode.mainnet.sui.io';
        this.WS_URL = 'wss://fullnode.mainnet.sui.io';
        this.DRC_COIN_TYPE = '0xe9f2a94efddc4f29cc343b9ba36884f974d5a7cb1b724515b6741cab9b99e4b6::DrariuxCoin::DRARIUXCOIN';
        this.SUI_COIN_TYPE = '0x2::sui::SUI';
        
        // Cache para datos de blockchain
        this.cache = new Map();
        this.cacheTimeout = 30000; // 30 segundos
        
        // Rate limiting
        this.lastRequest = 0;
        this.minRequestInterval = 100; // 100ms entre requests
        
        this.init();
    }
    
    async init() {
        try {
            await this.initializeProvider();
            this.setupEventListeners();
            this.checkWalletConnection();
            this.startPeriodicUpdates();
            
            console.log('Drariux Web3 System initialized successfully');
            console.log('SUI Provider:', this.RPC_URL);
            
        } catch (error) {
            console.error('Failed to initialize Drariux Web3:', error);
            this.showFallbackUI();
        }
    }
    
    async initializeProvider() {
        try {
            // Crear provider según documentación de Sui
            this.connection = new window.SUI.JsonRpcProvider(
                new window.SUI.Connection({
                    fullnode: this.RPC_URL,
                    websocket: this.WS_URL
                })
            );
            
            // Test connection
            const health = await this.connection.getRpcApiVersion();
            console.log('SUI RPC Health:', health);
            
        } catch (error) {
            console.error('Failed to initialize SUI provider:', error);
            throw error;
        }
    }
    
    setupEventListeners() {
        // Wallet button
        document.getElementById('walletBtn').addEventListener('click', () => {
            if (this.isConnected) {
                this.disconnectWallet();
            } else {
                this.showWalletModal();
            }
        });
        
        // Modal controls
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
        
        // Eventos globales para wallet
        window.addEventListener('walletConnected', () => {
            this.updateWalletUI();
            this.loadWalletData();
        });
        
        window.addEventListener('walletDisconnected', () => {
            this.updateWalletUI();
            this.clearWalletData();
        });
        
        // Prevenir errores de navegación
        window.addEventListener('beforeunload', () => {
            if (this.isConnected) {
                this.disconnectWallet();
            }
        });
    }
    
    async connectWallet(walletType) {
        try {
            // Verificar disponibilidad de wallet
            let wallet;
            let walletName;
            
            switch(walletType) {
                case 'slush':
                    wallet = window.slush;
                    walletName = 'Slush Wallet';
                    break;
                case 'martian':
                    wallet = window.martian;
                    walletName = 'Martian Wallet';
                    break;
                case 'suiet':
                    wallet = window.suiet;
                    walletName = 'Suiet Wallet';
                    break;
                default:
                    throw new Error('Tipo de wallet no soportado');
            }
            
            if (!wallet) {
                throw new Error(`${walletName} no está instalada. Por favor instala la extensión.`);
            }
            
            // Conectar wallet según documentación
            this.showNotification(`Conectando ${walletName}...`, 'info');
            
            // Intentar conectar
            const connectResponse = await wallet.connect();
            console.log('Wallet connect response:', connectResponse);
            
            // Obtener cuentas
            const accounts = await wallet.getAccounts();
            
            if (!accounts || accounts.length === 0) {
                throw new Error('No se encontraron cuentas en la wallet');
            }
            
            // Configurar wallet
            this.wallet = wallet;
            this.address = accounts[0];
            this.isConnected = true;
            this.walletType = walletType;
            
            // Guardar en localStorage
            localStorage.setItem('drariux_wallet_type', walletType);
            localStorage.setItem('drariux_address', this.address);
            
            // Actualizar UI
            this.hideWalletModal();
            this.updateWalletUI();
            await this.loadWalletData();
            
            // Disparar evento global
            window.dispatchEvent(new Event('walletConnected'));
            
            this.showNotification(`${walletName} conectada exitosamente`, 'success');
            
        } catch (error) {
            console.error('Error connecting wallet:', error);
            
            // Manejar errores específicos
            if (error.message.includes('not installed')) {
                this.showNotification('Por favor instala la extensión de la wallet', 'error');
            } else if (error.message.includes('User rejected')) {
                this.showNotification('Conexión cancelada por el usuario', 'warning');
            } else {
                this.showNotification(`Error de conexión: ${error.message}`, 'error');
            }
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
        
        // Limpiar estado
        this.wallet = null;
        this.address = null;
        this.isConnected = false;
        this.walletType = null;
        
        // Limpiar localStorage
        localStorage.removeItem('drariux_wallet_type');
        localStorage.removeItem('drariux_address');
        
        // Actualizar UI
        this.updateWalletUI();
        this.clearWalletData();
        
        // Disparar evento global
        window.dispatchEvent(new Event('walletDisconnected'));
        
        this.showNotification('Wallet desconectada', 'info');
    }
    
    async loadWalletData() {
        if (!this.isConnected || !this.address || !this.connection) {
            return;
        }
        
        try {
            // Implementar rate limiting
            const now = Date.now();
            if (now - this.lastRequest < this.minRequestInterval) {
                await this.delay(this.minRequestInterval - (now - this.lastRequest));
            }
            this.lastRequest = Date.now();
            
            // Obtener balance de SUI según documentación
            const suiBalance = await this.connection.getBalance({
                owner: this.address,
                coinType: this.SUI_COIN_TYPE
            });
            
            // Obtener balance de DRC
            const drcBalance = await this.connection.getBalance({
                owner: this.address,
                coinType: this.DRC_COIN_TYPE
            });
            
            // Actualizar UI con datos reales
            document.getElementById('walletAddress').textContent = this.formatAddress(this.address);
            document.getElementById('suiBalance').textContent = (parseInt(suiBalance.totalBalance) / 1e9).toFixed(4);
            document.getElementById('drcBalance').textContent = (parseInt(drcBalance.totalBalance) / 1e9).toFixed(2);
            
            // Mostrar información de wallet
            document.getElementById('walletInfo').style.display = 'block';
            
            // Cachear datos
            this.cache.set('suiBalance', {
                value: suiBalance.totalBalance,
                timestamp: Date.now()
            });
            
            this.cache.set('drcBalance', {
                value: drcBalance.totalBalance,
                timestamp: Date.now()
            });
            
        } catch (error) {
            console.error('Error loading wallet data:', error);
            
            // Usar datos cacheados si están disponibles
            const cachedSui = this.cache.get('suiBalance');
            const cachedDrc = this.cache.get('drcBalance');
            
            if (cachedSui && Date.now() - cachedSui.timestamp < this.cacheTimeout) {
                document.getElementById('suiBalance').textContent = (parseInt(cachedSui.value) / 1e9).toFixed(4);
            }
            
            if (cachedDrc && Date.now() - cachedDrc.timestamp < this.cacheTimeout) {
                document.getElementById('drcBalance').textContent = (parseInt(cachedDrc.value) / 1e9).toFixed(2);
            }
        }
    }
    
    clearWalletData() {
        document.getElementById('walletAddress').textContent = '-';
        document.getElementById('suiBalance').textContent = '0';
        document.getElementById('drcBalance').textContent = '0';
        document.getElementById('walletInfo').style.display = 'none';
        
        // Limpiar cache
        this.cache.clear();
    }
    
    updateWalletUI() {
        const walletBtn = document.getElementById('walletBtn');
        const walletText = document.getElementById('walletText');
        const walletStatus = document.getElementById('walletStatus');
        
        if (this.isConnected && this.address) {
            walletText.textContent = this.formatAddress(this.address);
            walletBtn.innerHTML = `
                <i class="fas fa-wallet"></i>
                <span>${walletText.textContent}</span>
            `;
            
            walletStatus.innerHTML = `
                <i class="fas fa-circle" style="color: #28a745;"></i>
                <span>Conectado: ${walletText.textContent}</span>
            `;
            walletStatus.classList.remove('disconnected');
            walletStatus.classList.add('connected');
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
            walletStatus.classList.remove('connected');
        }
    }
    
    async loadRealData() {
        if (!this.connection) {
            this.loadMockData();
            return;
        }
        
        try {
            // Obtener estadísticas de red según documentación
            const latestCheckpoint = await this.connection.getLatestCheckpointSequenceNumber();
            
            // Calcular uptime desde genesis
            const genesisDate = new Date('2025-12-15T00:00:00Z');
            const now = new Date();
            const uptimeMs = now.getTime() - genesisDate.getTime();
            const uptimeDays = Math.floor(uptimeMs / (1000 * 60 * 60 * 24));
            
            // Actualizar estadísticas
            document.getElementById('totalTransactions').textContent = parseInt(latestCheckpoint).toLocaleString();
            document.getElementById('uptime').textContent = `${uptimeDays} días`;
            
            // Mock algunas estadísticas que no están directamente disponibles
            const activeWallets = 1247 + Math.floor(Math.random() * 50);
            const totalBattles = 8934 + Math.floor(Math.random() * 200);
            
            document.getElementById('activeWallets').textContent = activeWallets.toLocaleString();
            document.getElementById('totalBattles').textContent = totalBattles.toLocaleString();
            
        } catch (error) {
            console.error('Error loading real data:', error);
            this.loadMockData();
        }
    }
    
    loadMockData() {
        // Fallback data cuando no hay conexión
        document.getElementById('activeWallets').textContent = '1,247';
        document.getElementById('totalBattles').textContent = '8,934';
        document.getElementById('totalTransactions').textContent = '125,450';
        document.getElementById('uptime').textContent = '45 días';
    }
    
    startPeriodicUpdates() {
        // Actualizar datos cada 30 segundos
        setInterval(() => {
            if (this.isConnected) {
                this.loadWalletData();
                this.loadRealData();
            }
        }, 30000);
        
        // Limpiar cache cada 5 minutos
        setInterval(() => {
            this.cleanupCache();
        }, 300000);
    }
    
    cleanupCache() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp > this.cacheTimeout) {
                this.cache.delete(key);
            }
        }
    }
    
    checkWalletConnection() {
        const savedWalletType = localStorage.getItem('drariux_wallet_type');
        const savedAddress = localStorage.getItem('drariux_address');
        
        if (savedWalletType && savedAddress) {
            // Intentar reconectar automáticamente después de un delay
            setTimeout(() => {
                this.connectWallet(savedWalletType);
            }, 2000);
        }
    }
    
    // Utilidades
    formatAddress(address) {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    showNotification(message, type = 'info', duration = 5000) {
        // Prevenir múltiples notificaciones
        const existingNotifications = document.querySelectorAll('.notification');
        if (existingNotifications.length > 3) {
            existingNotifications[0].remove();
        }
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
                <button class="close-notification" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Estilos mejorados
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease, opacity 0.3s ease;
            max-width: 400px;
            min-width: 300px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        `;
        
        document.body.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 100);
        
        // Auto-remover
        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.style.transform = 'translateX(100%)';
                notification.style.opacity = '0';
                setTimeout(() => {
                    if (document.body.contains(notification)) {
                        document.body.removeChild(notification);
                    }
                }, 300);
            }
        }, duration);
    }
    
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-triangle',
            warning: 'exclamation-circle',
            info: 'info-circle'
        };
        return icons[type] || icons.info;
    }
    
    getNotificationColor(type) {
        const colors = {
            success: 'linear-gradient(135deg, #28a745, #20c997)',
            error: 'linear-gradient(135deg, #dc3545, #c82333)',
            warning: 'linear-gradient(135deg, #ffc107, #e0a800)',
            info: 'linear-gradient(135deg, #17a2b8, #138496)'
        };
        return colors[type] || colors.info;
    }
    
    showWalletModal() {
        document.getElementById('walletModal').classList.add('active');
    }
    
    hideWalletModal() {
        document.getElementById('walletModal').classList.remove('active');
    }
    
    showFallbackUI() {
        // Mostrar UI sin conexión blockchain
        this.showNotification('Modo sin conexión blockchain activado', 'warning');
        
        // Cargar datos mock
        this.loadMockData();
        
        // Actualizar UI para reflejar estado desconectado
        document.querySelectorAll('[data-real-data]').forEach(el => {
            el.style.opacity = '0.6';
        });
    }
    
    // Método para transferir tokens (según docs de Sui)
    async transferTokens(toAddress, amount, coinType = this.DRC_COIN_TYPE) {
        if (!this.isConnected || !this.wallet) {
            throw new Error('Wallet no conectada');
        }
        
        try {
            // Crear transacción según documentación de Sui
            const tx = new window.SUI.TransactionBlock();
            
            // Split coins para la transferencia
            const coins = tx.splitCoins(
                tx.gas,
                [tx.pure(amount)]
            );
            
            // Transferir al destinatario
            tx.transferObjects(
                [coins],
                tx.pure(toAddress)
            );
            
            // Firmar y ejecutar transacción
            const result = await this.wallet.signAndExecuteTransactionBlock({
                transactionBlock: tx,
                options: {
                    showEffects: true,
                    showEvents: true
                }
            });
            
            console.log('Transfer result:', result);
            return result;
            
        } catch (error) {
            console.error('Error transferring tokens:', error);
            throw error;
        }
    }
    
    // Método para obtener objetos del usuario
    async getUserObjects() {
        if (!this.isConnected || !this.address) {
            return [];
        }
        
        try {
            const objects = await this.connection.getOwnedObjects({
                owner: this.address,
                options: {
                    showContent: true,
                    showType: true
                }
            });
            
            return objects.data || [];
        } catch (error) {
            console.error('Error getting user objects:', error);
            return [];
        }
    }
}

// Inicializar sistema Web3 mejorado
let web3System;

document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que SUI SDK esté disponible
    if (typeof window.SUI === 'undefined') {
        // Cargar SUI SDK si no está disponible
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/@mysten/sui.js@0.45.1/dist/index.umd.min.js';
        script.onload = () => {
            web3System = new DrariuxWeb3();
        };
        document.head.appendChild(script);
    } else {
        web3System = new DrariuxWeb3();
    }
    
    // Hacer globalmente disponible
    window.drariuxWeb3 = web3System;
    
    console.log('Drariux Web3 System ready');
});