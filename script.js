document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // Intersection Observer for Scroll Animations
    // ==========================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once animated in
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-up');
    fadeElements.forEach(el => observer.observe(el));

    // ==========================================
    // Clean Horizontal Gallery Slider
    // ==========================================
    const galleryGrid = document.querySelector('.gallery-grid');
    if (galleryGrid) {
        let isInteracting = false;
        let autoScrollSpeed = 0.5; // Smooth, gentle speed
        let scrollTimeout;

        // Track current state per item to avoid resetting classes every frame
        const itemStates = new Map();

        const updateCurveEffect = () => {
            const items = galleryGrid.querySelectorAll('.gallery-item');
            const gridCenter = galleryGrid.getBoundingClientRect().left + (galleryGrid.clientWidth / 2);
            
            items.forEach(item => {
                const itemCenter = item.getBoundingClientRect().left + (item.clientWidth / 2);
                const distanceFromCenter = itemCenter - gridCenter;
                const threshold = item.clientWidth * 0.7;

                let newState;
                if (Math.abs(distanceFromCenter) < threshold) {
                    newState = 'center';
                } else if (distanceFromCenter < 0) {
                    newState = 'side-left';
                } else {
                    newState = 'side-right';
                }

                // ONLY update if state actually changed — prevents transition re-triggering
                const currentState = itemStates.get(item);
                if (currentState !== newState) {
                    item.classList.remove('center', 'side-left', 'side-right');
                    item.classList.add(newState);
                    itemStates.set(item, newState);
                }
            });
        };

        const playScroll = () => {
            if (!isInteracting) {
                galleryGrid.scrollLeft += autoScrollSpeed;
            }
            
            const gap = 16;
            
            // Forward infinite loop
            if (galleryGrid.firstElementChild) {
                while (galleryGrid.scrollLeft >= galleryGrid.firstElementChild.offsetWidth + gap) {
                    galleryGrid.scrollLeft -= (galleryGrid.firstElementChild.offsetWidth + gap);
                    galleryGrid.appendChild(galleryGrid.firstElementChild);
                }
                // Backward infinite loop
                while (galleryGrid.scrollLeft <= 0) {
                    galleryGrid.prepend(galleryGrid.lastElementChild);
                    galleryGrid.scrollLeft += (galleryGrid.firstElementChild.offsetWidth + gap);
                }
            }

            updateCurveEffect();
            requestAnimationFrame(playScroll);
        };

        const pauseAutoScroll = () => {
            isInteracting = true;
            clearTimeout(scrollTimeout);
        };

        const resumeAutoScroll = () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                isInteracting = false;
            }, 1500);
        };

        // Desktop Drag
        let isDown = false;
        let startX;
        let scrollLeft;

        galleryGrid.addEventListener('mousedown', (e) => {
            isDown = true;
            pauseAutoScroll();
            startX = e.pageX - galleryGrid.offsetLeft;
            scrollLeft = galleryGrid.scrollLeft;
        });
        
        galleryGrid.addEventListener('mouseleave', () => {
            isDown = false;
            resumeAutoScroll();
        });
        
        galleryGrid.addEventListener('mouseup', () => {
            isDown = false;
            resumeAutoScroll();
        });
        
        galleryGrid.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - galleryGrid.offsetLeft;
            const walk = (x - startX) * 1.5;
            galleryGrid.scrollLeft = scrollLeft - walk;
        });

        // Touch & Scroll pausing
        galleryGrid.addEventListener('touchstart', pauseAutoScroll, {passive: true});
        galleryGrid.addEventListener('touchend', resumeAutoScroll, {passive: true});
        
        galleryGrid.addEventListener('wheel', () => {
            pauseAutoScroll();
            resumeAutoScroll();
        }, {passive: true});
        
        // Start animation
        playScroll();
    }

    // ==========================================
    // Lightbox Functionality
    // ==========================================
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxOverlay = document.querySelector('.lightbox-overlay');

    let currentLightboxIndex = 0;
    const totalImages = galleryItems.length;
    let touchStartX = 0;
    let touchEndX = 0;

    // Open Lightbox
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            // Allow any image to be clicked now since we removed the strict 3D click override
            currentLightboxIndex = parseInt(item.getAttribute('data-index'));
            updateLightboxContent();
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        });
    });

    // Close Lightbox
    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto'; // Restore scrolling
        // Optional: clear image src to prevent flashing old image on next open
        setTimeout(() => { lightboxImg.src = ''; }, 300);
    };

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxOverlay.addEventListener('click', closeLightbox);

    // Update Image and Counter
    const updateLightboxContent = () => {
        // Ensure index wraps around correctly
        if (currentLightboxIndex < 0) currentLightboxIndex = totalImages - 1;
        if (currentLightboxIndex >= totalImages) currentLightboxIndex = 0;

        const currentItem = document.querySelector(`.gallery-item[data-index="${currentLightboxIndex}"] img`);
        if (currentItem) {
            const imgSrc = currentItem.getAttribute('src');
            
            // Add slight fade effect for image transition
            lightboxImg.style.opacity = '0';
            setTimeout(() => {
                lightboxImg.src = imgSrc;
                lightboxImg.style.opacity = '1';
            }, 150);
            
            lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${totalImages}`;
        }
    };

    // Navigation
    const nextImage = () => {
        currentLightboxIndex++;
        updateLightboxContent();
    };

    const prevImage = () => {
        currentLightboxIndex--;
        updateLightboxContent();
    };

    lightboxNext.addEventListener('click', nextImage);
    lightboxPrev.addEventListener('click', prevImage);

    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
    });

    // Swipe Gestures for Mobile
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, {passive: true});

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, {passive: true});

    const handleSwipe = () => {
        const threshold = 50; // Minimum distance to be considered a swipe
        if (touchEndX < touchStartX - threshold) {
            nextImage(); // Swipe left
        }
        if (touchEndX > touchStartX + threshold) {
            prevImage(); // Swipe right
        }
    };
    // ==========================================
    // Video Audio Handling
    // ==========================================
    const enterBtn = document.querySelector('.scroll-indicator');
    const videoIframe = document.getElementById('wedding-video');

    if (enterBtn && videoIframe) {
        enterBtn.addEventListener('click', () => {
            // Browsers block autoplay with sound unless there is a user interaction.
            // By clicking 'Enter', the user provides that interaction, allowing us to unmute.
            videoIframe.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
            videoIframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
        });
    }
});
