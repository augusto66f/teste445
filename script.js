// Modern JavaScript for Academia Performance

class AcademiaPerformance {
    constructor() {
        this.isLoaded = false;
        this.observers = {};
        this.whatsappNumber = '5562999887766'; // Mude este número para o seu WhatsApp
        this.animationDelay = 200;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initScrollAnimations();
        this.initSmoothScrolling();
        this.initStatsCounter();
        this.initParallaxEffects();
        this.initTypingEffect();
        
        document.addEventListener('DOMContentLoaded', () => {
            this.isLoaded = true;
            this.showLoadingComplete();
        });
    }

    setupEventListeners() {
        window.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 16));
        window.addEventListener('resize', this.debounce(this.handleResize.bind(this), 250));
        this.setupIntersectionObservers();
        
        document.querySelectorAll('.plan-button, .whatsapp-button, .cta-final-button').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                if (button.classList.contains('plan-button')) {
                    this.handlePlanSelection(e);
                }
                this.openWhatsApp(button);
            });
        });

        this.initCardHoverEffects();
        this.setupKeyboardNavigation();
    }

    setupIntersectionObservers() {
        this.observers.animation = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        this.observers.counter = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    this.observers.counter.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        document.querySelectorAll('[data-aos]').forEach(el => {
            this.observers.animation.observe(el);
        });

        document.querySelectorAll('.stat-number').forEach(el => {
            this.observers.counter.observe(el);
        });
    }

    animateElement(element) {
        const animationType = element.getAttribute('data-aos') || 'fade-up';
        const delay = parseInt(element.getAttribute('data-delay')) || 0;
        
        setTimeout(() => {
            element.classList.add('animate-in');
            
            switch(animationType) {
                case 'fade-up':
                    element.classList.add('fade-in');
                    break;
                case 'slide-left':
                    element.classList.add('slide-in-left');
                    break;
                case 'slide-right':
                    element.classList.add('slide-in-right');
                    break;
                case 'scale':
                    element.classList.add('scale-in');
                    break;
                default:
                    element.classList.add('fade-in');
            }
        }, delay);
    }

    animateCounter(element) {
        // CORREÇÃO: Pega apenas os dígitos do texto, ignorando símbolos
        const target = parseInt(element.textContent.replace(/[^\d]/g, '')); 
        const duration = 2000;
        const start = performance.now();
        
        const updateCounter = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * easeProgress);
            
            const originalText = element.textContent;
            if (originalText.includes('+')) {
                element.textContent = current + '+';
            } else if (originalText.includes('%')) {
                element.textContent = current + '%';
            } else {
                element.textContent = current;
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };
        
        requestAnimationFrame(updateCounter);
    }

    openWhatsApp(button) {
        let message = '';
        
        const planName = button.getAttribute('data-plan');

        if (planName) {
            message = `Olá! Tenho interesse no plano ${planName} da Academia Performance. Podem me passar mais detalhes? 💪`;
        } else {
            message = `Olá! Gostaria de mais informações sobre a Academia Performance. 💪`;
        }
        
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${this.whatsappNumber}?text=${encodedMessage}`;
        
        button.classList.add('loading');
        
        setTimeout(() => {
            window.open(whatsappUrl, '_blank');
            button.classList.remove('loading');
        }, 300);
    }

    handlePlanSelection(e) {
        const button = e.target.closest('.plan-button');
        if (!button) return;
        
        const card = button.closest('.plan-card');
        
        document.querySelectorAll('.plan-card').forEach(c => {
            c.classList.remove('selected');
        });
        
        // CORREÇÃO: A linha abaixo foi removida para tirar o efeito azul.
        // card.classList.add('selected');
        
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }

    initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const headerOffset = 80;
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    initStatsCounter() {
        // Já implementado
    }

    initParallaxEffects() {
        const parallaxElements = document.querySelectorAll('.hero');
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const rate = scrolled * -0.5;
                element.style.transform = `translateY(${rate}px)`;
            });
        });
    }

    initTypingEffect() {
        const heroTitle = document.querySelector('.hero-title');
        if (!heroTitle) return;
        
        const text = heroTitle.innerHTML;
        heroTitle.innerHTML = '';
        heroTitle.style.opacity = '1';
        
        let index = 0;
        const typeSpeed = 50;
        
        const typeWriter = () => {
            if (index < text.length) {
                heroTitle.innerHTML += text.charAt(index);
                index++;
                setTimeout(typeWriter, typeSpeed);
            }
        };
        
        setTimeout(typeWriter, 1000);
    }

    initCardHoverEffects() {
        const cards = document.querySelectorAll('.benefit-card, .plan-card, .testimonial-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.createHoverRipple(card);
            });
            
            card.addEventListener('mousemove', (e) => {
                this.updateCardTilt(card, e);
            });
            
            card.addEventListener('mouseleave', () => {
                this.resetCardTilt(card);
            });
        });
    }

    createHoverRipple(element) {
        const ripple = document.createElement('div');
        ripple.className = 'hover-ripple';
        
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = '50%';
        ripple.style.top = '50%';
        ripple.style.transform = 'translate(-50%, -50%) scale(0)';
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(99, 102, 241, 0.1)';
        ripple.style.pointerEvents = 'none';
        ripple.style.transition = 'transform 0.6s ease';
        ripple.style.zIndex = '1';
        
        element.style.position = 'relative';
        element.appendChild(ripple);
        
        requestAnimationFrame(() => {
            ripple.style.transform = 'translate(-50%, -50%) scale(2)';
        });
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    updateCardTilt(card, e) {
        const rect = card.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const mouseX = e.clientX - centerX;
        const mouseY = e.clientY - centerY;
        
        const rotateX = (mouseY / rect.height) * -10;
        const rotateY = (mouseX / rect.width) * 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    }

    resetCardTilt(card) {
        card.style.transform = '';
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
            
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                if (e.ctrlKey) {
                    e.preventDefault();
                    this.navigateSections(e.key === 'ArrowDown' ? 'next' : 'prev');
                }
            }
        });
    }

    navigateSections(direction) {
        const sections = ['#home', '#beneficios', '#diferenciais', '#planos', '#depoimentos'];
        const currentSection = this.getCurrentSection();
        const currentIndex = sections.indexOf(currentSection);
        
        let targetIndex;
        if (direction === 'next') {
            targetIndex = currentIndex < sections.length - 1 ? currentIndex + 1 : 0;
        } else {
            targetIndex = currentIndex > 0 ? currentIndex - 1 : sections.length - 1;
        }
        
        const targetElement = document.querySelector(sections[targetIndex]);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    }

    getCurrentSection() {
        const sections = document.querySelectorAll('section, header');
        let current = '#home';
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 100) {
                current = '#' + section.id;
            }
        });
        
        return current;
    }

    handleScroll() {
        const scrolled = window.pageYOffset;
        this.updateScrollIndicator();
        this.updateParallaxElements(scrolled);
        this.toggleElementsOnScroll(scrolled);
    }

    updateScrollIndicator() {
        const scrollIndicator = document.querySelector('.scroll-indicator');
        if (scrollIndicator) {
            const scrolled = window.pageYOffset;
            const opacity = Math.max(0, 1 - (scrolled / 500));
            scrollIndicator.style.opacity = opacity;
        }
    }

    updateParallaxElements(scrolled) {
        document.querySelectorAll('.benefit-number').forEach((el, index) => {
            const speed = 0.3 + (index * 0.1);
            const yPos = -(scrolled * speed);
            el.style.transform = `translateY(${yPos}px)`;
        });
    }

    toggleElementsOnScroll(scrolled) {
        const heroBadge = document.querySelector('.hero-badge');
        if (heroBadge) {
            const opacity = Math.max(0, 1 - (scrolled / 300));
            heroBadge.style.opacity = opacity;
        }
    }

    handleResize() {
        this.updateViewportDependentStyles();
    }

    updateViewportDependentStyles() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }

    closeModals() {
    }

    showLoadingComplete() {
        document.body.classList.add('loaded');
        
        setTimeout(() => {
            document.querySelectorAll('.hero-content > *').forEach((el, index) => {
                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, index * 200);
            });
        }, 500);
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    debounce(func, wait, immediate) {
        let timeout;
        return function() {
            const context = this, args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }

    addAnimation(element, type = 'fade-in', delay = 0) {
        setTimeout(() => {
            element.classList.add(type);
        }, delay);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#00ff66ff'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Inicializar a aplicação
const academia = new AcademiaPerformance();

window.Academia = academia;

const dynamicStyles = `
    .hover-ripple {
        animation: ripple 0.6s linear;
    }
    
    @keyframes ripple {
        to {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
        }
    }
    
    .notification {
        font-weight: 500;
        font-size: 0.875rem;
    }
    
    .loaded .hero-content > * {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.8s ease;
    }
    
    .animaaate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
    
    .plan-caaard.selected {
        border-color: #5eff00ff;
        box-shadow: 0 0 0 3px rgba(0, 255, 47, 0.1);
        transform: translateY(-5px);
    }
    
    @media (preeefers-reduced-motion: reduce) {
        * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = dynamicStyles;
document.head.appendChild(styleSheet);

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(registration => {
            console.log('SW registered: ', registration);
        })
        .catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
        });
}