document.addEventListener('DOMContentLoaded', async function () {
    const petalsContainer = document.getElementById('petals');
    const tributesGrid = document.getElementById('tributesGrid');
    const searchInput = document.getElementById('searchInput');
    const noResults = document.getElementById('noResults');

    // 🌸 Petal animation
    const numPetals = 20;
    for (let i = 0; i < numPetals; i++) {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        const size = Math.random() * 20 + 10;
        petal.style.width = `${size}px`;
        petal.style.height = `${size}px`;
        petal.style.left = `${Math.random() * 100}%`;
        petal.style.top = `${Math.random() * 100}%`;
        petal.style.animationDuration = `${Math.random() * 15 + 15}s`;
        petal.style.animationDelay = `${Math.random() * 10}s`;
        petalsContainer.appendChild(petal);
    }

    // 🌐 Fetch tributes from Supabase
    const { data: tributes, error } = await supabase
        .from('tributes')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching tributes:', error.message);
        tributesGrid.innerHTML = `<p style="color: red;">Failed to load tributes.</p>`;
        return;
    }

    // 🎴 Function to create and return tribute card element
    function createTributeCard(tribute, index) {
        const card = document.createElement('div');
        card.classList.add('tribute-card');
        card.setAttribute('data-name', tribute.name || '');
        card.setAttribute('data-relationship', tribute.relationship || '');

        card.innerHTML = `
            <i class="fas fa-quote-right quote-icon"></i>
            <div class="tribute-message">${tribute.message}</div>
            <div class="tribute-fade"></div>
            <button class="read-more-btn">Read More</button>
            <div class="tribute-author">
                <div class="author-icon">
                    <i class="fas fa-user"></i>
                </div>
                <div class="author-details">
                    <div class="author-name">${tribute.name || 'Anonymous'}</div>
                    <div class="author-relationship">${tribute.relationship || ''}</div>
                </div>
            </div>
        `;

        // Animation delay
        setTimeout(() => {
            card.style.animation = 'fadeInUp 0.8s ease-in-out forwards';
        }, 100 * index);

        return card;
    }

    // 🎨 Render tributes
    function renderTributes(list) {
        tributesGrid.innerHTML = '';
        if (list.length === 0) {
            noResults.style.display = 'block';
            return;
        }

        noResults.style.display = 'none';

        list.forEach((tribute, index) => {
            const card = createTributeCard(tribute, index);
            tributesGrid.appendChild(card);
        });

        attachReadMoreListeners();
    }

    // 🔍 Filter function
    function filterTributes() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const filtered = tributes.filter(t =>
            (t.name && t.name.toLowerCase().includes(searchTerm)) ||
            (t.relationship && t.relationship.toLowerCase().includes(searchTerm))
        );

        renderTributes(filtered);
    }

    // 📖 Add Read More button logic
    function attachReadMoreListeners() {
        document.querySelectorAll('.tribute-card').forEach(card => {
            const msg = card.querySelector('.tribute-message');
            const fade = card.querySelector('.tribute-fade');
            const btn = card.querySelector('.read-more-btn');

            if (msg.scrollHeight > msg.clientHeight) {
                card.classList.add('show-read-more', 'show-fade');
                btn.style.display = 'block';
                fade.style.display = 'block';
            } else {
                btn.style.display = 'none';
                fade.style.display = 'none';
            }

            btn.addEventListener('click', () => {
                showModal(msg.textContent);
            });
        });
    }

    // 🪟 Modal logic
    function showModal(content) {
        let modal = document.getElementById('tribute-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'tribute-modal';
            modal.innerHTML = `
                <div class="modal-backdrop"></div>
                <div class="modal-content">
                    <button class="modal-close">&times;</button>
                    <div class="modal-message"></div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.querySelector('.modal-close').onclick = () => modal.style.display = 'none';
            modal.querySelector('.modal-backdrop').onclick = () => modal.style.display = 'none';
        }

        modal.querySelector('.modal-message').textContent = content;
        modal.style.display = 'flex';
    }

    // 🧠 Event listeners
    searchInput.addEventListener('input', filterTributes);

    // 📦 Initial render
    renderTributes(tributes);
});
