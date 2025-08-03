document.addEventListener('DOMContentLoaded', function () {
    const photoInput = document.getElementById('photo');
    const fileNameSpan = document.getElementById('fileName');
    const tributeForm = document.getElementById('tributeForm');
    const successMessage = document.getElementById('successMessage');
    const submitForm = document.getElementById('submitTributeForm');
    const previewImage = document.getElementById('previewImage');
    const previewPlaceholder = document.getElementById('previewPlaceholder');
    const photoPreview = document.getElementById('photoPreview');

    // Handle photo preview
    photoInput.addEventListener('change', function () {
        const file = this.files[0];
        if (file) {
            fileNameSpan.textContent = file.name;
            const reader = new FileReader();
            reader.onload = function (e) {
                previewImage.src = e.target.result;
                previewImage.style.display = 'block';
                previewPlaceholder.style.display = 'none';
                photoPreview.style.border = 'none';
            };
            reader.readAsDataURL(file);
        } else {
            fileNameSpan.textContent = '';
            previewImage.style.display = 'none';
            previewPlaceholder.style.display = 'flex';
            photoPreview.style.border = '2px dashed #e7d4c0';
        }
    });

    // Handle form submission
    submitForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const relationship = document.getElementById('relationship').value.trim();
        const message = document.getElementById('message').value.trim();
        const photoFile = photoInput.files[0];
        const photoDesc = document.getElementById('photoDescription').value.trim();

        let photoUrl = null;
        let filePath = null;

        try {
            // Upload photo to Supabase Storage and insert into photos table
            if (photoFile) {
                const fileExt = photoFile.name.split('.').pop();
                const uniqueName = `${Date.now()}.${fileExt}`;
                filePath = uniqueName;

                const { error: uploadError } = await supabase
                    .storage
                    .from('gallery')
                    .upload(filePath, photoFile, {
                        cacheControl: '3600',
                        upsert: false
                    });

                if (uploadError) throw new Error(`Upload error: ${uploadError.message}`);

                const { data: publicData, error: urlError } = supabase
                    .storage
                    .from('gallery')
                    .getPublicUrl(filePath);

                if (urlError || !publicData?.publicUrl) throw new Error('Unable to get public URL.');

                photoUrl = publicData.publicUrl;

                const { error: dbPhotoError } = await supabase.from('photos').insert([
                    {
                        uploader_name: name || 'Anonymous',
                        description: photoDesc,
                        photo_url: photoUrl,
                        path: filePath
                    }
                ]);

                if (dbPhotoError) throw new Error(`Photo table error: ${dbPhotoError.message}`);
            }

            // Insert into tributes table
            const { error: tributeError } = await supabase.from('tributes').insert([
                {
                    name,
                    relationship,
                    message,
                    photo_url: photoUrl,
                    photo_desc: photoDesc
                }
            ]);

            if (tributeError) throw new Error(`Tribute error: ${tributeError.message}`);

            // Show success animation
            createSparkles();
            setTimeout(() => {
                tributeForm.style.display = 'none';
                successMessage.style.display = 'block';
                successMessage.style.animation = 'fadeIn 0.8s ease-in-out forwards';
            }, 800);

        } catch (error) {
            console.error('Caught error:', error.message || error);
            alert('Something went wrong. Please check the console.');
        }
    });

    // Sparkle animation
    function createSparkles() {
        const submitBtn = document.querySelector('.submit-btn');
        const btnRect = submitBtn.getBoundingClientRect();
        const formRect = tributeForm.getBoundingClientRect();

        for (let i = 0; i < 20; i++) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');

            const x = btnRect.left + btnRect.width / 2 - formRect.left + (Math.random() - 0.5) * btnRect.width;
            const y = btnRect.top + btnRect.height / 2 - formRect.top + (Math.random() - 0.5) * btnRect.height;

            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;
            sparkle.style.width = `${Math.random() * 8 + 4}px`;
            sparkle.style.height = `${Math.random() * 8 + 4}px`;

            const colors = ['#e7d4c0', '#d1b8a3', '#f8f1e9'];
            sparkle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

            const duration = Math.random() * 1 + 0.5;
            const distance = Math.random() * 100 + 50;
            const angle = Math.random() * 360;
            const dx = Math.cos(angle * Math.PI / 180) * distance;
            const dy = Math.sin(angle * Math.PI / 180) * distance;

            sparkle.style.animation = `sparkle ${duration}s ease-out forwards`;
            sparkle.style.transform = `translate(${dx}px, ${dy}px) scale(0)`;

            tributeForm.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), duration * 1000);
        }
    }
});
