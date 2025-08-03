document.addEventListener('DOMContentLoaded', function() {
            // Create dandelion seeds
            const dandelionBg = document.getElementById('dandelion-bg');
            const numSeeds = 30;
            
            for (let i = 0; i < numSeeds; i++) {
                const seed = document.createElement('div');
                seed.classList.add('dandelion-seed');
                
                // Random size between 3px and 8px
                const size = Math.random() * 5 + 3;
                seed.style.width = `${size}px`;
                seed.style.height = `${size}px`;
                
                // Random position
                seed.style.left = `${Math.random() * 100}%`;
                seed.style.top = `${Math.random() * 100}%`;
                
                // Random animation duration between 15s and 30s
                const duration = Math.random() * 15 + 15;
                seed.style.animationDuration = `${duration}s`;
                
                // Random delay
                const delay = Math.random() * 10;
                seed.style.animationDelay = `${delay}s`;
                
                dandelionBg.appendChild(seed);
            }
        });

        (function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'967669664467958a',t:'MTc1Mzg5NDgyMS4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();