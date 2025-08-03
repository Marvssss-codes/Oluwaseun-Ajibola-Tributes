document.addEventListener('DOMContentLoaded', function () {
    const photoInput = document.getElementById('photo');
    const previewContainer = document.getElementById('previewContainer');
    const previewImage = document.getElementById('previewImage');
    const fileName = document.getElementById('fileName');
    const uploadArea = document.getElementById('uploadArea');
    const uploadForm = document.getElementById('uploadForm');
    const successMessage = document.getElementById('successMessage');
    const photoUploadForm = document.getElementById('photoUploadForm');

    // Handle file selection
    photoInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
            const file = this.files[0];
            fileName.textContent = file.name;

            const reader = new FileReader();
            reader.onload = function (e) {
                previewImage.src = e.target.result;
                previewContainer.style.display = 'block';
                uploadArea.style.borderColor = '#d1b8a3';
            };
            reader.readAsDataURL(file);
        }
    });

    // Drag and drop support
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });

    function highlight() {
        uploadArea.style.borderColor = '#d1b8a3';
        uploadArea.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
    }

    function unhighlight() {
        uploadArea.style.borderColor = '#e7d4c0';
        uploadArea.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
    }

    uploadArea.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files && files.length) {
            photoInput.files = files;
            const event = new Event('change', { bubbles: true });
            photoInput.dispatchEvent(event);
        }
    }

    // Handle form submission
    photoUploadForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const uploaderName = document.getElementById('name').value.trim() || 'Anonymous';
        const photoDesc = document.getElementById('photoDescription').value.trim();
        const photoFile = document.getElementById('photo').files[0];

        try {
            if (photoFile) {
                const fileExt = photoFile.name.split('.').pop();
                const fileName = `${Date.now()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { data: uploadData, error: uploadError } = await supabase
                    .storage
                    .from('gallery')
                    .upload(filePath, photoFile, {
                        cacheControl: '3600',
                        upsert: false
                    });

                if (uploadError) {
                    console.error("Photo upload error:", uploadError);
                    throw uploadError;
                }

                const { data: publicURLData, error: publicUrlError } = supabase
                    .storage
                    .from('gallery')
                    .getPublicUrl(filePath);

                if (publicUrlError || !publicURLData?.publicUrl) {
                    console.error("Public URL error:", publicUrlError);
                    throw publicUrlError || new Error("Failed to get public URL.");
                }

                const photoUrl = publicURLData.publicUrl;

                const { error: insertError } = await supabase
                    .from('photos')
                    .insert([
                        {
                            uploader_name: uploaderName,
                            description: photoDesc,
                            photo_url: photoUrl
                        }
                    ]);

                if (insertError) {
                    console.error("Insert error:", insertError);
                    throw insertError;
                }
            }

            // Sparkles and success message
            createSparkles();
            setTimeout(function () {
                uploadForm.style.display = 'none';
                successMessage.style.display = 'block';
                successMessage.style.animation = 'fadeIn 0.8s ease-in-out forwards';
            }, 800);

        } catch (error) {
            console.error('Caught error:', error.message || error);
            alert('Something went wrong. Please check the console for more info.');
        }
    });

    // Sparkle animation
    function createSparkles() {
        const submitBtn = document.querySelector('.submit-btn');
        const btnRect = submitBtn.getBoundingClientRect();
        const formRect = uploadForm.getBoundingClientRect();

        for (let i = 0; i < 20; i++) {
            const sparkle = document.createElement('div');
            sparkle.style.position = 'absolute';
            sparkle.style.width = '8px';
            sparkle.style.height = '8px';
            sparkle.style.borderRadius = '50%';
            sparkle.style.backgroundColor = '#e7d4c0';
            sparkle.style.zIndex = '10';

            const x = btnRect.left + btnRect.width / 2 - formRect.left + (Math.random() - 0.5) * btnRect.width;
            const y = btnRect.top + btnRect.height / 2 - formRect.top + (Math.random() - 0.5) * btnRect.height;

            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;

            const duration = Math.random() * 1 + 0.5;
            const distance = Math.random() * 100 + 50;
            const angle = Math.random() * 360;
            const dx = Math.cos(angle * Math.PI / 180) * distance;
            const dy = Math.sin(angle * Math.PI / 180) * distance;

            sparkle.style.transition = `all ${duration}s ease-out`;
            setTimeout(() => {
                sparkle.style.transform = `translate(${dx}px, ${dy}px) scale(0)`;
                sparkle.style.opacity = '0';
            }, 10);

            uploadForm.appendChild(sparkle);
            setTimeout(() => {
                sparkle.remove();
            }, duration * 1000);
        }
    }
});
