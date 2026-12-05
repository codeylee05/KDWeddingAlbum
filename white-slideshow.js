
let photos = [];

const slideshow = document.getElementById('slideshow');

const photoA = document.getElementById('photoA');
const photoB = document.getElementById('photoB');

const closeButton = document.getElementById('closeButton');
const previousButton = document.getElementById('previousButton');
const nextButton = document.getElementById('nextButton');
const pauseButton = document.getElementById('pauseButton');
const downloadButton = document.getElementById('downloadButton');

const photoCounter = document.getElementById('photoCounter');
const progressBar = document.getElementById('progressBar');

let currentIndex = 0;
let activeImage = photoA;
let isPlaying = false;
let elapsed = 0;
let timer = null;
let requestId = 0;

const duration = 5000;
const imageCache = new Map();

async function loadPhotos() {
    try {
        const response = await fetch('./white_photos.json');

        if (!response.ok) {
            throw new Error('Could not load white_photos.json');
        }

        const data = await response.json();
        photos = data.photos;

        if (!photos.length) {
            throw new Error('No photographs found');
        }

        const params = new URLSearchParams(window.location.search);
        const requestedPhoto = params.get('photo');

        if (requestedPhoto) {
            const photoIndex = photos.findIndex(
                photo => photo.id === requestedPhoto
            );

            if (photoIndex !== -1) {
                currentIndex = photoIndex;
            }
        }

        await showPhoto(currentIndex);
        preloadUpcoming();

    } catch (error) {
        console.error(error);
        photoCounter.textContent = 'Unable to load photos';
    }
}

function preloadPhoto(url) {
    if (imageCache.has(url)) {
        return imageCache.get(url);
    }

    const promise = new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(url);
        image.onerror = reject;
        image.src = url;

        if (image.complete && image.naturalWidth > 0) {
            resolve(url);
        }
    });

    imageCache.set(url, promise);

    return promise;
}

function preloadUpcoming() {
    for (let i = 1; i <= 3; i++) {
        const index = (currentIndex + i) % photos.length;
        preloadPhoto(photos[index].original).catch(() => { });
    }
}

async function showPhoto(index) {
    const thisRequest = ++requestId;
    const url = photos[index].original;

    try {
        await preloadPhoto(url);
    } catch {
        if (thisRequest === requestId) {
            photoCounter.textContent = 'Image unavailable';
        }
        return;
    }

    if (thisRequest !== requestId) return;

    const nextImage = activeImage === photoA ? photoB : photoA;

    nextImage.src = url;
    nextImage.classList.add('active');
    activeImage.classList.remove('active');

    activeImage = nextImage;
    currentIndex = index;

    photoCounter.textContent = `${currentIndex + 1} / ${photos.length}`;

    preloadUpcoming();
}

async function downloadPhoto() {
    if (!photos.length) return;

    const url = photos[currentIndex].original;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Download failed');
        }

        const blob = await response.blob();
        const downloadUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        const filename = decodeURIComponent(
            new URL(url).pathname.split('/').pop()
        );

        link.href = downloadUrl;
        link.download = filename || `white-wedding-photo-${currentIndex + 1}.jpg`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

    } catch (error) {
        alert('Unable to download this photo. Please try again.');
    }
}

function resetTimer() {
    elapsed = 0;
    progressBar.style.width = '0%';
}

function stopTimer() {
    clearInterval(timer);
    timer = null;
}

function startTimer() {
    stopTimer();

    if (!isPlaying) return;

    timer = setInterval(() => {
        elapsed += 50;

        progressBar.style.width =
            `${Math.min((elapsed / duration) * 100, 100)}%`;

        if (elapsed >= duration) {
            nextPhoto();
        }
    }, 50);
}

async function nextPhoto() {
    if (!photos.length) return;

    stopTimer();
    resetTimer();

    const nextIndex = (currentIndex + 1) % photos.length;

    await showPhoto(nextIndex);

    if (isPlaying) startTimer();
}

async function previousPhoto() {
    if (!photos.length) return;

    stopTimer();
    resetTimer();

    const previousIndex =
        (currentIndex - 1 + photos.length) % photos.length;

    await showPhoto(previousIndex);

    if (isPlaying) startTimer();
}

function togglePause() {
    isPlaying = !isPlaying;

    pauseButton.textContent = isPlaying ? 'Ⅱ' : '▶';

    if (isPlaying) {
        startTimer();
    } else {
        stopTimer();
    }
}

function closeSlideshow() {
    stopTimer();
    window.location.href = 'white-gallery.html';
}

nextButton.addEventListener('click', nextPhoto);
previousButton.addEventListener('click', previousPhoto);
pauseButton.addEventListener('click', togglePause);
closeButton.addEventListener('click', closeSlideshow);
downloadButton.addEventListener('click', downloadPhoto);

let touchStartX = 0;

slideshow.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

slideshow.addEventListener('touchend', (event) => {
    const touchEndX = event.changedTouches[0].screenX;
    const difference = touchStartX - touchEndX;

    if (Math.abs(difference) < 50) return;

    if (difference > 0) {
        nextPhoto();
    } else {
        previousPhoto();
    }
}, { passive: true });

loadPhotos();
