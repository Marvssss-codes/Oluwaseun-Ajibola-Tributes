document.addEventListener('DOMContentLoaded', () => {
    const galleryContainer = document.getElementById('galleryContainer');
    const searchInput = document.getElementById('searchInput');
    const noResults = document.getElementById('noResults');

    async function fetchGallery() {
        try {
            const { data: photos, error } = await supabase
                .from('photos')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            console.log("📸 Fetched gallery items:", photos);

            galleryContainer.innerHTML = ''; // Clear existing items

            photos.forEach(photo => {
                let publicUrl = photo.photo_url;

                // Ensure it's a full URL
                if (!publicUrl.startsWith('http')) {
                    const { data: urlData } = supabase
                        .storage
                        .from('gallery')
                        .getPublicUrl(photo.photo_url);

                    publicUrl = urlData?.publicUrl || '';
                }

                const item = document.createElement('div');
                item.classList.add('gallery-item');
                item.setAttribute('data-caption', photo.description || '');

                item.innerHTML = `
                    <div class="photo-frame">
                        <img src="${publicUrl}" alt="${photo.description || 'Photo'}">
                        <svg class="frame-svg" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="0" y="0" width="100" height="100" fill="none" stroke="#e7d4c0" stroke-width="1" stroke-dasharray="2,2" />
                            <path d="M0,0 L10,10 M90,10 L100,0 M0,100 L10,90 M90,90 L100,100" stroke="#d1b8a3" stroke-width="1" />
                        </svg>
                    </div>
                    <div class="photo-caption">${photo.description || ''}</div>
                `;

                galleryContainer.appendChild(item);

                // Trigger fade-in animation
                setTimeout(() => {
                    item.classList.add('visible');
                }, 100);
            });

            handleSearch(); // Apply initial search filter (in case input is pre-filled)

        } catch (err) {
            console.error("⚠️ Error fetching gallery:", err);
        }
    }

    function handleSearch() {
        const term = searchInput.value.trim().toLowerCase();
        const items = galleryContainer.querySelectorAll('.gallery-item');
        let found = false;

        items.forEach(item => {
            const caption = item.getAttribute('data-caption')?.toLowerCase() || '';
            const matches = caption.includes(term);
            item.style.display = matches ? 'block' : 'none';
            if (matches) found = true;
        });

        noResults.style.display = found ? 'none' : 'block';
    }

    searchInput.addEventListener('input', handleSearch);

    fetchGallery();
});
