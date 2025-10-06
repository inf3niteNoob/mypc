// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling for navigation links
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Add click event listeners to navigation links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        scrollToSection(targetId);
    });
});

// Navbar background change on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.spec-card, .gallery-item, .performance-card');

    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Gallery item click handler for potential modal functionality
document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
        const component = item.dataset.component;
        console.log(`Clicked on ${component} component`);

        // Add a subtle animation feedback
        item.style.transform = 'scale(0.95)';
        setTimeout(() => {
            item.style.transform = '';
        }, 150);
    });
});

// Performance metrics counter animation
function animateCounters() {
    const counters = document.querySelectorAll('.metric-value');

    counters.forEach(counter => {
        const target = counter.textContent;
        const isNumeric = /^\d+/.test(target);

        if (isNumeric) {
            const finalNumber = parseInt(target.replace(/[^\d]/g, ''));
            let currentNumber = 0;
            const increment = finalNumber / 50;

            const timer = setInterval(() => {
                currentNumber += increment;
                if (currentNumber >= finalNumber) {
                    counter.textContent = target;
                    clearInterval(timer);
                } else {
                    counter.textContent = Math.floor(currentNumber).toLocaleString();
                }
            }, 30);
        }
    });
}

// Trigger counter animation when performance section is visible
const performanceSection = document.getElementById('performance');
const performanceObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            performanceObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

if (performanceSection) {
    performanceObserver.observe(performanceSection);
}

// Removed parallax effect so the case doesn't move on scroll
// New parallax: move the whole hero image group (case + pieces) together
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroGroup = document.querySelector('.hero-image');

    if (heroGroup && scrolled < window.innerHeight) {
        const rate = scrolled * -0.5;
        heroGroup.style.transform = `translateY(${rate}px)`;
    }
});

// Add typing effect to hero title
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }

    type();
}

// Initialize typing effect when page loads
document.addEventListener('DOMContentLoaded', () => {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        setTimeout(() => {
            typeWriter(heroTitle, originalText, 80);
        }, 500);
    }

    // Randomized start for orbit items, then transition into orbit
    const orbit = document.querySelector('.orbit');
    const items = document.querySelectorAll('.orbit .orbit-item');
    if (orbit && items.length) {
        const heroImage = document.querySelector('.hero-image');
        const center = { x: 0, y: 0 }; // we use transforms from center

        // Config
        const ITEM_SIZE = 112; // must match CSS
        const INVISIBLE_BORDER = 24; // extra radius padding to avoid touching
        const ITEM_RADIUS = ITEM_SIZE / 2 + INVISIBLE_BORDER;
        const MIN_RADIUS = 220; // min distance from center
        const MAX_RADIUS = 460; // max scatter distance from center
        const MAX_ATTEMPTS = 500;

        const placed = [];

        function polarToCartesian(angleDeg, radiusPx) {
            const rad = (angleDeg * Math.PI) / 180;
            return {
                x: Math.cos(rad) * radiusPx,
                y: Math.sin(rad) * radiusPx
            };
        }

        function collides(p, list) {
            for (let i = 0; i < list.length; i++) {
                const q = list[i];
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                if (Math.hypot(dx, dy) < ITEM_RADIUS * 2) return true;
            }
            return false;
        }

        function placeNonOverlapping() {
            let attempts = 0;
            placed.length = 0;

            items.forEach((item) => {
                const img = item.querySelector('img');
                item.style.animation = 'none';

                let pos, angle, dist;
                do {
                    // Random angle and distance within ring
                    angle = Math.random() * 360;
                    dist = MIN_RADIUS + Math.random() * (MAX_RADIUS - MIN_RADIUS);
                    pos = polarToCartesian(angle, dist);
                    attempts++;
                    if (attempts > MAX_ATTEMPTS) break;
                } while (collides(pos, placed));

                placed.push(pos);

                // Apply transforms: rotate container by angle, then translate image by dist
                item.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
                if (img) {
                    // Tilt threshold between -10deg and 10deg
                    const tilt = (Math.random() * 20 - 10).toFixed(2);
                    img.style.setProperty('--tx', `${dist}px`);
                    img.style.setProperty('--tilt', `${tilt}deg`);
                }
            });
        }

        placeNonOverlapping();
        // Keep them scattered; do not start orbiting
    }
});

// Add hover effects to spec cards
document.querySelectorAll('.spec-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px) scale(1.02)';
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
    });
});

// Add ripple effect to buttons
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

    button.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add ripple effect to CTA button
const ctaButton = document.querySelector('.cta-button');
if (ctaButton) {
    ctaButton.addEventListener('click', createRipple);
}

// Add CSS for ripple effect
const style = document.createElement('style');
style.textContent = `
    .cta-button {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';

    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Add keyboard navigation support
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // Close mobile menu if open
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }
});

// Add focus styles for accessibility
document.querySelectorAll('a, button').forEach(element => {
    element.addEventListener('focus', () => {
        element.style.outline = '2px solid var(--primary-color)';
        element.style.outlineOffset = '2px';
    });

    element.addEventListener('blur', () => {
        element.style.outline = 'none';
    });
});

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debouncing to scroll events
const debouncedScrollHandler = debounce(() => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
}, 10);

window.addEventListener('scroll', debouncedScrollHandler);

// Add error handling for images
document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
        img.style.display = 'none';
        console.warn(`Failed to load image: ${img.src}`);
    });
});

// Add lazy loading for images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}
