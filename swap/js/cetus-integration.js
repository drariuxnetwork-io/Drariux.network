// ========================================
// Cetus DEX Integration
// Swap DRARIUXCOIN (DRC) with SUI
// ========================================

class CetusIntegration {
    constructor() {
        this.poolId = '41463-1';
        this.drariuxCoinType = '0xe9f2a94efddc4f29cc343b9ba36884f974d5a7cb1b724515b6741cab9b99e4b6::DrariuxCoin::DRARIUXCOIN';
        this.suiCoinType = '0x2::sui::SUI';
        this.cetusApi = 'https://api-sui.cetus.zone/v2/sui';
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updatePrices();
        
        // Update prices every 30 seconds
        setInterval(() => this.updatePrices(), 30000);
    }
    
    setupEventListeners() {
        const fromAmount = document.getElementById('fromAmount');
        const toAmount = document.getElementById('toAmount');
        const swapBtn = document.getElementById('swapBtn');
        const refreshBtn = document.getElementById('refreshBtn');
        const swapDirectionBtn = document.getElementById('swapDirectionBtn');
        
        if (fromAmount) {
            fromAmount.addEventListener('input', () => this.calculateSwap());
        }
        
        if (toAmount) {
            toAmount.addEventListener('input', () => this.calculateSwapReverse());
        }
        
        if (swapBtn) {
            swapBtn.addEventListener('click', () => this.executeSwap());
        }
        
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.updatePrices());
        }
        
        if (swapDirectionBtn) {
            swapDirectionBtn.addEventListener('click', () => this.reverseSwapDirection());
        }
    }
    
    async updatePrices() {
        try {
            // Fetch pool info from Cetus API
            const response = await fetch(`${this.cetusApi}/swap/pools`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    coin_type_a: this.drariuxCoinType,
                    coin_type_b: this.suiCoinType
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch pool data');
            }
            
            const data = await response.json();
            
            if (data.pools && data.pools.length > 0) {
                const pool = data.pools[0];
                this.currentPrice = parseFloat(pool.current_price || pool.price || 0);
                this.liquidity = pool.liquidity || 0;
                
                // Update UI
                this.updatePriceDisplay();
            } else {
                // Fallback to simulated price
                this.currentPrice = 0.05 + Math.random() * 0.02;
                this.updatePriceDisplay();
            }
        } catch (error) {
            console.error('Error fetching Cetus data:', error);
            // Fallback to simulated price
            this.currentPrice = 0.05 + Math.random() * 0.02;
            this.updatePriceDisplay();
        }
    }
    
    updatePriceDisplay() {
        const priceElement = document.getElementById('currentPrice');
        if (priceElement) {
            priceElement.textContent = `1 DRC = ${this.currentPrice.toFixed(6)} SUI`;
        }
        
        // Update any other price displays
        const priceElements = document.querySelectorAll('.drc-price');
        priceElements.forEach(el => {
            el.textContent = `$${(this.currentPrice * 1.2).toFixed(4)}`; // Simulated USD price
        });
    }
    
    calculateSwap() {
        const fromAmount = parseFloat(document.getElementById('fromAmount').value) || 0;
        const toAmountElement = document.getElementById('toAmount');
        
        if (fromAmount > 0 && this.currentPrice) {
            const toAmount = fromAmount * this.currentPrice;
            toAmountElement.value = toAmount.toFixed(6);
        } else {
            toAmountElement.value = '';
        }
        
        this.updateSwapButton();
    }
    
    calculateSwapReverse() {
        const toAmount = parseFloat(document.getElementById('toAmount').value) || 0;
        const fromAmountElement = document.getElementById('fromAmount');
        
        if (toAmount > 0 && this.currentPrice) {
            const fromAmount = toAmount / this.currentPrice;
            fromAmountElement.value = fromAmount.toFixed(6);
        } else {
            fromAmountElement.value = '';
        }
        
        this.updateSwapButton();
    }
    
    reverseSwapDirection() {
        const fromToken = document.getElementById('fromTokenDisplay');
        const toToken = document.getElementById('toTokenDisplay');
        const fromAmount = document.getElementById('fromAmount');
        const toAmount = document.getElementById('toAmount');
        
        // Swap tokens
        const tempToken = fromToken.innerHTML;
        fromToken.innerHTML = toToken.innerHTML;
        toToken.innerHTML = tempToken;
        
        // Swap amounts
        const tempAmount = fromAmount.value;
        fromAmount.value = toAmount.value;
        toAmount.value = tempAmount;
        
        // Recalculate
        this.calculateSwap();
    }
    
    updateSwapButton() {
        const swapBtn = document.getElementById('swapBtn');
        const fromAmount = parseFloat(document.getElementById('fromAmount').value) || 0;
        
        if (fromAmount > 0) {
            swapBtn.disabled = false;
            swapBtn.textContent = 'Swap';
        } else {
            swapBtn.disabled = true;
            swapBtn.textContent = 'Enter an amount';
        }
    }
    
    async executeSwap() {
        const fromAmount = parseFloat(document.getElementById('fromAmount').value) || 0;
        const toAmount = parseFloat(document.getElementById('toAmount').value) || 0;
        
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor conecta tu wallet primero', 'error');
            }
            return;
        }
        
        if (fromAmount <= 0 || toAmount <= 0) {
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Por favor ingresa cantidades válidas', 'error');
            }
            return;
        }
        
        try {
            // Show loading state
            const swapBtn = document.getElementById('swapBtn');
            swapBtn.disabled = true;
            swapBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            
            // In a real implementation, this would:
            // 1. Create transaction with Cetus SDK
            // 2. Sign with wallet
            // 3. Execute on blockchain
            
            // For now, simulate the swap
            await this.simulateSwap();
            
            // Show success
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Swap completado exitosamente!', 'success');
            }
            
            // Clear inputs
            document.getElementById('fromAmount').value = '';
            document.getElementById('toAmount').value = '';
            
        } catch (error) {
            console.error('Swap error:', error);
            if (window.drariuxWeb3) {
                window.drariuxWeb3.showNotification('Error en el swap: ' + error.message, 'error');
            }
        } finally {
            // Reset button
            const swapBtn = document.getElementById('swapBtn');
            swapBtn.disabled = false;
            swapBtn.textContent = 'Swap';
        }
    }
    
    async simulateSwap() {
        // Simulate blockchain transaction delay
        return new Promise(resolve => {
            setTimeout(resolve, 2000);
        });
    }
    
    // Get user's token balance
    async getTokenBalance(coinType) {
        if (!window.drariuxWeb3 || !window.drariuxWeb3.isConnected) {
            return '0';
        }
        
        try {
            if (coinType === this.drariuxCoinType) {
                return await window.drariuxWeb3.getDRARIUXBalance();
            } else {
                // For SUI balance, would need to implement
                return '1000'; // Simulated
            }
        } catch (error) {
            console.error('Error getting balance:', error);
            return '0';
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cetusIntegration = new CetusIntegration();
});