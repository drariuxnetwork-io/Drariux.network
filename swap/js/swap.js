// ========================================
// DRARIUX SWAP - SWAP LOGIC
// Integración simulada con Cetus DEX
// ========================================

class DrariuxSwap {
    constructor() {
        this.fromToken = {
            symbol: 'DRC',
            name: 'DRARIUXCOIN',
            address: '0xe9f2a94efddc4f29cc343b9ba36884f974d5a7cb1b724515b6741cab9b99e4b6::DrariuxCoin::DRARIUXCOIN',
            decimals: 9,
            icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='40' fill='%23ff7b25'/><text x='50' y='60' text-anchor='middle' fill='white' font-size='40' font-family='Arial'>D</text></svg>"
        };
        
        this.toToken = {
            symbol: 'SUI',
            name: 'SUI',
            address: '0x2::sui::SUI',
            decimals: 9,
            icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='40' fill='%236366f1'/><text x='50' y='60' text-anchor='middle' fill='white' font-size='30' font-family='Arial'>SUI</text></svg>"
        };
        
        this.exchangeRate = 0.0025; // 1 DRC = 0.0025 SUI
        this.isSwapping = false;
        this.selectedTokenInput = null; // 'from' or 'to'
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateExchangeRate();
        this.loadTransactionHistory();
        
        // Update balances if wallet is connected
        if (window.drariuxWeb3 && window.drariuxWeb3.isConnected) {
            this.updateBalances();
        }
        
        // Auto-refresh rate every 30 seconds
        setInterval(() => this.updateExchangeRate(), 30000);
        
        console.log('Drariux Swap initialized');
    }
    
    setupEventListeners() {
        // Input amount changes
        document.getElementById('fromAmount').addEventListener('input', (e) => {
            this.calculateOutputAmount();
        });
        
        // Token selectors
        document.getElementById('fromTokenSelector').addEventListener('click', () => {
            this.selectedTokenInput = 'from';
            this.showTokenModal();
        });
        
        document.getElementById('toTokenSelector').addEventListener('click', () => {
            this.selectedTokenInput = 'to';
            this.showTokenModal();
        });
        
        // Swap direction
        document.getElementById('swapDirectionBtn').addEventListener('click', () => {
            this.swapDirection();
        });
        
        // Swap button
        document.getElementById('swapBtn').addEventListener('click', () => {
            this.executeSwap();
        });
        
        // Settings and refresh
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.showSettings();
        });
        
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.updateExchangeRate();
        });
        
        document.getElementById('rateRefreshBtn').addEventListener('click', () => {
            this.updateExchangeRate();
        });
        
        // Modal events
        document.getElementById('closeTokenModal').addEventListener('click', () => {
            this.hideTokenModal();
        });
        
        document.getElementById('closeTransactionModal').addEventListener('click', () => {
            this.hideTransactionModal();
        });
        
        // Token selection
        document.querySelectorAll('.token-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectToken(e.currentTarget);
            });
        });
        
        // Token search
        document.getElementById('tokenSearch').addEventListener('input', (e) => {
            this.filterTokens(e.target.value);
        });
        
        // Wallet connection event
        document.addEventListener('walletConnected', () => {
            this.updateSwapButton();
            this.updateBalances();
        });
        
        document.addEventListener('walletDisconnected', () => {
            this.updateSwapButton();
            this.clearBalances();
        });
    }
    
    calculateOutputAmount() {
        const fromAmount = parseFloat(document.getElementById('fromAmount').value) || 0;
        const toAmount = fromAmount * this.exchangeRate;
        
        document.getElementById('toAmount').value = toAmount.toFixed(6);
        
        // Show transaction details if amount > 0
        const detailsDiv = document.getElementById('transactionDetails');
        if (fromAmount > 0) {
            detailsDiv.style.display = 'block';
            this.updateTransactionDetails(fromAmount, toAmount);
        } else {
            detailsDiv.style.display = 'none';
        }
        
        this.updateSwapButton();
    }
    
    updateTransactionDetails(fromAmount, toAmount) {
        const gasFee = 0.001; // SUI
        const platformFee = toAmount * 0.001; // 0.1%
        const totalReceive = toAmount - platformFee;
        
        document.getElementById('gasFee').textContent = `${gasFee} SUI`;
        document.getElementById('platformFee').textContent = `0.1%`;
        document.getElementById('totalReceive').textContent = `${totalReceive.toFixed(6)} SUI`;
    }
    
    swapDirection() {
        // Swap tokens
        const temp = this.fromToken;
        this.fromToken = this.toToken;
        this.toToken = temp;
        
        // Update exchange rate (inverse)
        this.exchangeRate = 1 / this.exchangeRate;
        
        // Update UI
        this.updateTokenDisplays();
        this.updateExchangeRateDisplay();
        
        // Recalculate amounts
        this.calculateOutputAmount();
        
        // Animation
        const arrowBtn = document.getElementById('swapDirectionBtn');
        arrowBtn.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            arrowBtn.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    updateTokenDisplays() {
        // Update from token
        const fromDisplay = document.getElementById('fromTokenDisplay');
        fromDisplay.querySelector('.token-icon').src = this.fromToken.icon;
        fromDisplay.querySelector('.token-symbol').textContent = this.fromToken.symbol;
        
        // Update to token
        const toDisplay = document.getElementById('toTokenDisplay');
        toDisplay.querySelector('.token-icon').src = this.toToken.icon;
        toDisplay.querySelector('.token-symbol').textContent = this.toToken.symbol;
    }
    
    updateExchangeRate() {
        // Simulate fetching rate from Cetus
        // In real implementation, this would call Cetus API
        const variation = (Math.random() - 0.5) * 0.0001;
        this.exchangeRate = 0.0025 + variation;
        
        this.updateExchangeRateDisplay();
        this.calculateOutputAmount();
        
        // Update pool info
        this.updatePoolInfo();
    }
    
    updateExchangeRateDisplay() {
        const rateDisplay = document.getElementById('exchangeRate');
        rateDisplay.textContent = this.exchangeRate.toFixed(6);
        
        // Add animation
        rateDisplay.style.color = 'var(--orange-primary)';
        setTimeout(() => {
            rateDisplay.style.color = '';
        }, 500);
    }
    
    updatePoolInfo() {
        // Simulate pool statistics
        const drcLiquidity = 1250000 + Math.floor(Math.random() * 10000);
        const suiLiquidity = 3125 + Math.floor(Math.random() * 50);
        const volume24h = 12450 + Math.floor(Math.random() * 1000);
        const apy = 45.2 + (Math.random() - 0.5) * 2;
        
        document.getElementById('drcLiquidity').textContent = `${drcLiquidity.toLocaleString()} DRC`;
        document.getElementById('suiLiquidity').textContent = `${suiLiquidity.toLocaleString()} SUI`;
        document.getElementById('volume24h').textContent = `$${volume24h.toLocaleString()}`;
        document.getElementById('apy').textContent = `${apy.toFixed(1)}%`;
    }
    
    updateBalances() {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            this.clearBalances();
            return;
        }
        
        // Simulate fetching balances
        // In real implementation, this would call SUI RPC
        const drcBalance = 1000 + Math.floor(Math.random() * 100);
        const suiBalance = 5 + Math.random() * 2;
        
        document.getElementById('fromBalance').textContent = `${drcBalance} DRC`;
        document.getElementById('toBalance').textContent = `${suiBalance.toFixed(4)} SUI`;
    }
    
    clearBalances() {
        document.getElementById('fromBalance').textContent = '0';
        document.getElementById('toBalance').textContent = '0';
    }
    
    updateSwapButton() {
        const fromAmount = parseFloat(document.getElementById('fromAmount').value) || 0;
        const walletBtn = document.getElementById('swapBtn');
        const walletText = document.getElementById('swapBtnText');
        
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            walletBtn.disabled = true;
            walletText.textContent = 'Conecta tu Wallet';
            walletBtn.className = 'btn btn-secondary w-100';
        } else if (fromAmount <= 0) {
            walletBtn.disabled = true;
            walletText.textContent = 'Ingresa una cantidad';
            walletBtn.className = 'btn btn-secondary w-100';
        } else {
            walletBtn.disabled = false;
            walletText.textContent = 'Intercambiar';
            walletBtn.className = 'btn btn-primary w-100';
        }
    }
    
    showTokenModal() {
        document.getElementById('tokenModal').classList.add('active');
    }
    
    hideTokenModal() {
        document.getElementById('tokenModal').classList.remove('active');
    }
    
    selectToken(tokenOption) {
        const symbol = tokenOption.dataset.symbol;
        const address = tokenOption.dataset.address;
        const name = tokenOption.querySelector('.token-name').textContent;
        const icon = tokenOption.querySelector('.token-icon').src;
        
        const selectedToken = {
            symbol,
            name,
            address,
            icon,
            decimals: 9
        };
        
        if (this.selectedTokenInput === 'from') {
            this.fromToken = selectedToken;
        } else {
            this.toToken = selectedToken;
        }
        
        this.updateTokenDisplays();
        this.hideTokenModal();
        
        // Update exchange rate if both tokens are different
        if (this.fromToken.symbol !== this.toToken.symbol) {
            this.updateExchangeRate();
        }
    }
    
    filterTokens(searchTerm) {
        const tokens = document.querySelectorAll('.token-option');
        const term = searchTerm.toLowerCase();
        
        tokens.forEach(token => {
            const name = token.querySelector('.token-name').textContent.toLowerCase();
            const symbol = token.querySelector('.token-symbol').textContent.toLowerCase();
            
            if (name.includes(term) || symbol.includes(term)) {
                token.style.display = 'flex';
            } else {
                token.style.display = 'none';
            }
        });
    }
    
    async executeSwap() {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            window.drariuxWeb3.showNotification('Por favor conecta tu wallet primero', 'error');
            return;
        }
        
        const fromAmount = parseFloat(document.getElementById('fromAmount').value);
        if (fromAmount <= 0) {
            window.drariuxWeb3.showNotification('Por favor ingresa una cantidad válida', 'error');
            return;
        }
        
        // Show transaction modal
        this.showTransactionModal();
        
        try {
            // Simulate swap execution
            // In real implementation, this would call Cetus SDK
            await this.simulateSwapExecution();
            
        } catch (error) {
            console.error('Swap error:', error);
            this.showTransactionError(error.message);
        }
    }
    
    async simulateSwapExecution() {
        // Step 1: Create transaction
        this.updateTransactionStatus('Creando transacción...', 'spinner');
        await this.delay(2000);
        
        // Step 2: Sign transaction
        this.updateTransactionStatus('Firmando transacción...', 'spinner');
        await this.delay(2000);
        
        // Step 3: Submit to network
        this.updateTransactionStatus('Enviando a la red...', 'spinner');
        await this.delay(2000);
        
        // Step 4: Wait for confirmation
        this.updateTransactionStatus('Esperando confirmación...', 'spinner');
        await this.delay(3000);
        
        // Success
        const txHash = '0x' + Array.from({length: 64}, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
        this.updateTransactionStatus('¡Transacción exitosa!', 'success', txHash);
        
        // Add to history
        this.addTransactionToHistory(txHash);
        
        // Update balances
        this.updateBalances();
        
        // Clear inputs
        setTimeout(() => {
            document.getElementById('fromAmount').value = '';
            document.getElementById('toAmount').value = '';
            document.getElementById('transactionDetails').style.display = 'none';
            this.hideTransactionModal();
            this.updateSwapButton();
        }, 2000);
    }
    
    updateTransactionStatus(text, icon, txHash = null) {
        document.getElementById('transactionStatusText').textContent = text;
        
        const iconElement = document.getElementById('transactionStatusIcon');
        iconElement.innerHTML = `<i class="fas fa-${icon === 'spinner' ? 'spinner fa-spin' : 'check-circle'}"></i>`;
        
        if (icon === 'success') {
            iconElement.style.color = 'var(--success)';
        } else if (icon === 'error') {
            iconElement.style.color = 'var(--danger)';
        } else {
            iconElement.style.color = 'var(--orange-primary)';
        }
        
        if (txHash) {
            document.getElementById('txHash').textContent = txHash;
            document.getElementById('transactionHash').style.display = 'block';
        }
    }
    
    showTransactionError(errorMessage) {
        this.updateTransactionStatus(`Error: ${errorMessage}`, 'error');
        
        setTimeout(() => {
            this.hideTransactionModal();
        }, 3000);
    }
    
    showTransactionModal() {
        document.getElementById('transactionModal').classList.add('active');
        this.updateTransactionStatus('Procesando transacción...', 'spinner');
        document.getElementById('transactionHash').style.display = 'none';
    }
    
    hideTransactionModal() {
        document.getElementById('transactionModal').classList.remove('active');
    }
    
    addTransactionToHistory(txHash) {
        const fromAmount = parseFloat(document.getElementById('fromAmount').value);
        const toAmount = parseFloat(document.getElementById('toAmount').value);
        
        const transaction = {
            hash: txHash,
            from: `${fromAmount} ${this.fromToken.symbol}`,
            to: `${toAmount.toFixed(6)} ${this.toToken.symbol}`,
            rate: this.exchangeRate.toFixed(6),
            timestamp: new Date().toISOString(),
            status: 'success'
        };
        
        // Save to localStorage
        const history = this.getTransactionHistory();
        history.unshift(transaction);
        
        // Keep only last 20 transactions
        if (history.length > 20) {
            history.splice(20);
        }
        
        localStorage.setItem('drariux_swap_history', JSON.stringify(history));
        this.renderTransactionHistory();
    }
    
    getTransactionHistory() {
        const saved = localStorage.getItem('drariux_swap_history');
        return saved ? JSON.parse(saved) : [];
    }
    
    loadTransactionHistory() {
        this.renderTransactionHistory();
    }
    
    renderTransactionHistory() {
        const history = this.getTransactionHistory();
        const container = document.getElementById('transactionHistory');
        
        if (history.length === 0) {
            container.innerHTML = `
                <div class="empty-history">
                    <i class="fas fa-exchange-alt"></i>
                    <p>No hay transacciones recientes</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = history.map(tx => `
            <div class="transaction-item">
                <div class="transaction-header">
                    <div class="transaction-type">
                        <i class="fas fa-exchange-alt"></i>
                        Swap ${tx.from.split(' ')[1]} → ${tx.to.split(' ')[1]}
                    </div>
                    <div class="transaction-status ${tx.status}">
                        <i class="fas fa-${tx.status === 'success' ? 'check-circle' : 'times-circle'}"></i>
                    </div>
                </div>
                <div class="transaction-details">
                    <div class="transaction-amounts">
                        <span class="from-amount">${tx.from}</span>
                        <i class="fas fa-arrow-right"></i>
                        <span class="to-amount">${tx.to}</span>
                    </div>
                    <div class="transaction-meta">
                        <span class="rate">Tasa: 1 ${tx.from.split(' ')[1]} = ${tx.rate} ${tx.to.split(' ')[1]}</span>
                        <span class="time">${new Date(tx.timestamp).toLocaleString()}</span>
                    </div>
                </div>
                <div class="transaction-actions">
                    <a href="https://suiscan.xyz/mainnet/tx/${tx.hash}" target="_blank" class="btn btn-sm btn-secondary">
                        <i class="fas fa-external-link-alt"></i> Ver en Explorer
                    </a>
                </div>
            </div>
        `).join('');
    }
    
    showSettings() {
        if (window.drariuxWeb3) {
            window.drariuxWeb3.showNotification('Configuración próximamente disponible', 'info');
        }
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Add CSS for transaction history items
const additionalStyles = `
    .transaction-item {
        background: rgba(10, 22, 40, 0.4);
        border-radius: var(--border-radius-sm);
        padding: 1rem;
        margin-bottom: 0.75rem;
        border: 1px solid rgba(255, 123, 37, 0.1);
    }
    
    .transaction-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }
    
    .transaction-type {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 600;
    }
    
    .transaction-status.success {
        color: var(--success);
    }
    
    .transaction-status.failed {
        color: var(--danger);
    }
    
    .transaction-amounts {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }
    
    .from-amount, .to-amount {
        font-weight: 600;
    }
    
    .transaction-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        color: var(--gray-medium);
    }
    
    .transaction-actions {
        margin-top: 0.5rem;
        text-align: right;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize swap when DOM is loaded
let drariuxSwap;

document.addEventListener('DOMContentLoaded', () => {
    // Wait for main.js to load
    setTimeout(() => {
        drariuxSwap = new DrariuxSwap();
        console.log('Drariux Swap initialized');
    }, 100);
});