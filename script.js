/**
 * Coupon Distribution System
 * A first-come-first-served coupon distribution application
 * Uses localStorage for persistence across page reloads
 */

class CouponDistributor {
    constructor() {
        // Configuration
        this.STORAGE_KEY = 'couponSystem';
        this.TOTAL_COUPONS = 25;
        
        // DOM elements
        this.getCouponBtn = document.getElementById('getCouponBtn');
        this.messageArea = document.getElementById('messageArea');
        this.messageText = document.getElementById('messageText');
        this.couponCode = document.getElementById('couponCode');
        this.remainingCount = document.getElementById('remainingCount');
        this.distributedCount = document.getElementById('distributedCount');
        this.progressFill = document.getElementById('progressFill');
        this.resetBtn = document.getElementById('resetBtn');
        
        // Initialize the system
        this.init();
    }
    
    /**
     * Initialize the coupon distribution system
     */
    init() {
        // Check for reset parameter in URL
        this.checkResetParameter();
        
        // Load or create coupon data
        this.loadCouponData();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Update the UI
        this.updateUI();
        
        // Show reset button if reset parameter is present
        this.toggleResetButton();
    }
    
    /**
     * Generate unique coupon codes
     * @returns {Array} Array of 25 unique coupon codes
     */
    generateCouponCodes() {
        const codes = [];
        const prefixes = ['SAVE', 'DEAL', 'DISC', 'SPEC', 'GIFT'];
        const suffixes = ['2025', 'NOW', 'VIP', 'PRO', 'MAX'];
        
        // Generate 25 unique codes
        for (let i = 0; i < this.TOTAL_COUPONS; i++) {
            let code;
            do {
                const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
                const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
                const number = Math.floor(Math.random() * 900) + 100; // 3-digit number
                code = `${prefix}${number}${suffix}`;
            } while (codes.includes(code)); // Ensure uniqueness
            
            codes.push(code);
        }
        
        return codes;
    }
    
    /**
     * Load coupon data from localStorage or create new data
     */
    loadCouponData() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        
        if (stored) {
            try {
                this.couponData = JSON.parse(stored);
                // Validate the stored data structure
                if (!this.couponData.availableCoupons || !Array.isArray(this.couponData.availableCoupons)) {
                    throw new Error('Invalid data structure');
                }
            } catch (error) {
                console.warn('Invalid stored data, creating new coupon set');
                this.createNewCouponData();
            }
        } else {
            this.createNewCouponData();
        }
    }
    
    /**
     * Create new coupon data and save to localStorage
     */
    createNewCouponData() {
        this.couponData = {
            availableCoupons: this.generateCouponCodes(),
            distributedCoupons: [],
            totalDistributed: 0
        };
        this.saveCouponData();
    }
    
    /**
     * Save coupon data to localStorage
     */
    saveCouponData() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.couponData));
        } catch (error) {
            console.error('Failed to save coupon data:', error);
            this.showMessage('Storage error. Your progress may not be saved.', 'error');
        }
    }
    
    /**
     * Set up event listeners
     */
    setupEventListeners() {
        this.getCouponBtn.addEventListener('click', () => this.distributeCoupon());
        this.resetBtn.addEventListener('click', () => this.resetSystem());
        
        // Add keyboard support for accessibility
        this.getCouponBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.distributeCoupon();
            }
        });
    }
    
    /**
     * Distribute a coupon to the user
     */
    distributeCoupon() {
        // Check if button is disabled
        if (this.getCouponBtn.disabled) {
            return;
        }
        
        // Check if coupons are available
        if (this.couponData.availableCoupons.length === 0) {
            this.showMessage("You're too late! All coupons have been distributed.", 'error');
            this.disableButton();
            return;
        }
        
        // Get a random coupon from available ones
        const randomIndex = Math.floor(Math.random() * this.couponData.availableCoupons.length);
        const selectedCoupon = this.couponData.availableCoupons.splice(randomIndex, 1)[0];
        
        // Add to distributed coupons
        this.couponData.distributedCoupons.push({
            code: selectedCoupon,
            timestamp: new Date().toISOString()
        });
        this.couponData.totalDistributed++;
        
        // Save the updated data
        this.saveCouponData();
        
        // Show success message with coupon code
        this.showCouponSuccess(selectedCoupon);
        
        // Update UI
        this.updateUI();
        
        // Check if this was the last coupon
        if (this.couponData.availableCoupons.length === 0) {
            setTimeout(() => {
                this.showMessage("That was the last coupon! All coupons have been distributed.", 'error');
                this.disableButton();
            }, 3000); // Show after 3 seconds
        }
    }
    
    /**
     * Show success message with coupon code
     * @param {string} couponCode - The distributed coupon code
     */
    showCouponSuccess(couponCode) {
        this.messageText.textContent = 'Congratulations! Here\'s your exclusive coupon:';
        this.couponCode.textContent = couponCode;
        this.couponCode.classList.remove('hidden');
        
        this.messageArea.className = 'message-area success';
        
        // Add copy-to-clipboard functionality
        this.couponCode.style.cursor = 'pointer';
        this.couponCode.title = 'Click to copy';
        this.couponCode.onclick = () => this.copyCouponCode(couponCode);
    }
    
    /**
     * Copy coupon code to clipboard
     * @param {string} couponCode - The coupon code to copy
     */
    copyCouponCode(couponCode) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(couponCode).then(() => {
                this.showTemporaryMessage('Coupon code copied to clipboard!');
            }).catch(() => {
                this.fallbackCopyTextToClipboard(couponCode);
            });
        } else {
            this.fallbackCopyTextToClipboard(couponCode);
        }
    }
    
    /**
     * Fallback method for copying text to clipboard
     * @param {string} text - The text to copy
     */
    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showTemporaryMessage('Coupon code copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy coupon code:', err);
        } finally {
            document.body.removeChild(textArea);
        }
    }
    
    /**
     * Show a temporary message
     * @param {string} message - The message to show
     */
    showTemporaryMessage(message) {
        const originalText = this.messageText.textContent;
        this.messageText.textContent = message;
        
        setTimeout(() => {
            this.messageText.textContent = originalText;
        }, 2000);
    }
    
    /**
     * Show a message to the user
     * @param {string} message - The message to display
     * @param {string} type - The message type ('success' or 'error')
     */
    showMessage(message, type = 'success') {
        this.messageText.textContent = message;
        this.couponCode.classList.add('hidden');
        this.messageArea.className = `message-area ${type}`;
    }
    
    /**
     * Update the user interface
     */
    updateUI() {
        const remaining = this.couponData.availableCoupons.length;
        const distributed = this.couponData.totalDistributed;
        const progressPercentage = (distributed / this.TOTAL_COUPONS) * 100;
        
        // Update counters
        this.remainingCount.textContent = remaining;
        this.distributedCount.textContent = distributed;
        
        // Update progress bar
        this.progressFill.style.width = `${progressPercentage}%`;
        
        // Update button state
        if (remaining === 0) {
            this.disableButton();
        } else {
            this.enableButton();
        }
        
        // Add visual feedback for low stock
        if (remaining <= 5 && remaining > 0) {
            this.remainingCount.style.color = '#EF4444'; // Red color for urgency
            this.remainingCount.parentElement.style.borderColor = 'rgba(239, 68, 68, 0.3)';
            this.remainingCount.parentElement.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        } else {
            this.remainingCount.style.color = '';
            this.remainingCount.parentElement.style.borderColor = '';
            this.remainingCount.parentElement.style.backgroundColor = '';
        }
    }
    
    /**
     * Disable the coupon button
     */
    disableButton() {
        this.getCouponBtn.disabled = true;
        this.getCouponBtn.innerHTML = `
            <span class="btn-text">All Coupons Distributed</span>
            <span class="btn-icon">🔒</span>
        `;
    }
    
    /**
     * Enable the coupon button
     */
    enableButton() {
        this.getCouponBtn.disabled = false;
        this.getCouponBtn.innerHTML = `
            <span class="btn-text">Get Your Coupon</span>
            <span class="btn-icon">🎫</span>
        `;
    }
    
    /**
     * Check for reset parameter in URL
     */
    checkResetParameter() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('reset') === 'true') {
            this.resetSystem(false); // Don't reload the page
        }
    }
    
    /**
     * Toggle visibility of reset button based on URL parameter
     */
    toggleResetButton() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('reset') === 'true') {
            this.resetBtn.classList.remove('hidden');
        }
    }
    
    /**
     * Reset the coupon system
     * @param {boolean} reload - Whether to reload the page after reset
     */
    resetSystem(reload = true) {
        if (confirm('Are you sure you want to reset the coupon system? This will restore all 25 coupons.')) {
            // Clear localStorage
            localStorage.removeItem(this.STORAGE_KEY);
            
            if (reload) {
                // Reload the page
                window.location.href = window.location.pathname + '?reset=true';
            } else {
                // Reinitialize without reload
                this.createNewCouponData();
                this.updateUI();
                this.messageArea.classList.add('hidden');
                this.showMessage('System reset successfully! All coupons are now available.', 'success');
                setTimeout(() => {
                    this.messageArea.classList.add('hidden');
                }, 3000);
            }
        }
    }
}

/**
 * Initialize the application when the DOM is fully loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // Create and start the coupon distribution system
    const couponSystem = new CouponDistributor();
    
    // Add some visual enhancements
    addVisualEnhancements();
    
    // Console information for developers
    console.log('🎟️ Coupon Distribution System initialized');
    console.log('💡 Add ?reset=true to the URL to enable reset functionality');
});

/**
 * Add visual enhancements and animations
 */
function addVisualEnhancements() {
    // Add floating animation to the card
    const card = document.querySelector('.card');
    if (card) {
        let isFloating = false;
        
        card.addEventListener('mouseenter', () => {
            if (!isFloating) {
                isFloating = true;
                card.style.transform = 'translateY(-5px) scale(1.02)';
                card.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            isFloating = false;
            card.style.transform = '';
            card.style.boxShadow = '';
        });
    }
    
    // Add ripple effect to buttons
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', createRipple);
    });
}

/**
 * Create ripple effect on button click
 * @param {Event} event - The click event
 */
function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    // Add ripple styles
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(255, 255, 255, 0.6)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple 0.6s linear';
    ripple.style.pointerEvents = 'none';
    
    // Ensure button has relative positioning
    if (getComputedStyle(button).position === 'static') {
        button.style.position = 'relative';
    }
    
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add ripple animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

/**
 * Handle page visibility changes
 * Useful for analytics or pausing animations when page is hidden
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('🔄 Page hidden - pausing animations');
    } else {
        console.log('✨ Page visible - resuming animations');
    }
});

/**
 * Error handling for the application
 */
window.addEventListener('error', (event) => {
    console.error('🚨 Application error:', event.error);
    
    // Show user-friendly error message
    const messageArea = document.getElementById('messageArea');
    const messageText = document.getElementById('messageText');
    
    if (messageArea && messageText) {
        messageText.textContent = 'Something went wrong. Please refresh the page and try again.';
        messageArea.className = 'message-area error';
    }
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('🚨 Unhandled promise rejection:', event.reason);
    event.preventDefault(); // Prevent the default browser error handling
});