
const photoGrid = document.getElementById('photoGrid');

async function loadWhiteGallery() {
    try {
        const response = await fetch('./white_photos.json');

        if (!response.ok) {
            throw new Error('Could not load white_photos.json');
        }

        const data = await response.json();

        data.photos.forEach((photo) => {
            const img = document.createElement('img');

            img.src = photo.thumbnail;
            img.alt = 'White wedding photograph';
            img.loading = 'lazy';
            img.decoding = 'async';

            img.addEventListener('click', () => {
                window.location.href =
                    `white-slideshow.html?photo=${encodeURIComponent(photo.id)}`;
            });

            photoGrid.appendChild(img);
        });

    } catch (error) {
        console.error(error);
        photoGrid.textContent = 'Unable to load photographs.';
    }
}

loadWhiteGallery();
