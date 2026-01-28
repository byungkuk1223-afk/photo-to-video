// ===== Photo to Video App =====

class PhotoToVideoApp {
    constructor() {
        this.photos = [];
        this.currentEditIndex = null;
        this.isGenerating = false;
        this.audioBuffer = null;

        // New State Variables
        this.videoStartIndex = 0;
        this.audioStartIndex = 0;

        this.initElements();
        this.initEventListeners();
    }

    initElements() {
        // Sections
        this.uploadSection = document.getElementById('uploadSection');
        this.editorSection = document.getElementById('editorSection');

        // Upload
        this.uploadZone = document.getElementById('uploadZone');
        this.fileInput = document.getElementById('fileInput');

        // Editor
        this.photoGrid = document.getElementById('photoGrid');
        this.addMoreBtn = document.getElementById('addMoreBtn');

        // Settings
        this.durationSelect = document.getElementById('duration');
        this.transitionSelect = document.getElementById('transition');
        this.motionEffectSelect = document.getElementById('motionEffect');
        this.resolutionSelect = document.getElementById('resolution');
        this.imageFitSelect = document.getElementById('imageFit');
        this.audioInput = document.getElementById('audioInput');

        // Advanced Settings (Removed from DOM, kept in state)

        // Action buttons
        this.previewBtn = document.getElementById('previewBtn');
        this.generateBtn = document.getElementById('generateBtn');

        // Preview Modal
        this.previewModal = document.getElementById('previewModal');
        this.previewCanvas = document.getElementById('previewCanvas');
        this.closePreview = document.getElementById('closePreview');
        this.closePreviewBtn = document.getElementById('closePreviewBtn');

        // Progress Modal
        this.progressModal = document.getElementById('progressModal');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');

        // Text Modal
        this.textModal = document.getElementById('textModal');
        this.closeTextModal = document.getElementById('closeTextModal');
        this.slideText = document.getElementById('slideText');
        this.textPosition = document.getElementById('textPosition');
        this.textSize = document.getElementById('textSize');
        this.textColor = document.getElementById('textColor');
        this.textBgColor = document.getElementById('textBgColor');
        this.textBgOpacity = document.getElementById('textBgOpacity');
        this.cancelTextBtn = document.getElementById('cancelTextBtn');
        this.saveTextBtn = document.getElementById('saveTextBtn');
    }

    initEventListeners() {
        // Upload Zone Events
        this.uploadZone.addEventListener('click', () => this.fileInput.click());
        this.uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadZone.addEventListener('dragleave', () => this.handleDragLeave());
        this.uploadZone.addEventListener('drop', (e) => this.handleDrop(e));
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Image Fit
        this.imageFitSelect.addEventListener('change', () => this.handleImageFitChange());

        // Audio Input
        this.audioInput.addEventListener('change', (e) => this.handleAudioSelect(e));

        // Add More Button
        this.addMoreBtn.addEventListener('click', () => this.fileInput.click());

        // Action Buttons
        this.previewBtn.addEventListener('click', () => this.showPreview());
        this.generateBtn.addEventListener('click', () => this.generateVideo());

        // Preview Modal
        this.closePreview.addEventListener('click', () => this.hidePreview());
        this.closePreviewBtn.addEventListener('click', () => this.hidePreview());
        this.previewModal.addEventListener('click', (e) => {
            if (e.target === this.previewModal) this.hidePreview();
        });

        // Text Modal
        this.closeTextModal.addEventListener('click', () => this.hideTextModal());
        this.cancelTextBtn.addEventListener('click', () => this.hideTextModal());
        this.saveTextBtn.addEventListener('click', () => this.saveText());
        this.textModal.addEventListener('click', (e) => {
            if (e.target === this.textModal) this.hideTextModal();
        });
    }

    // ===== File Handling =====
    handleDragOver(e) {
        e.preventDefault();
        this.uploadZone.classList.add('dragover');
    }

    handleDragLeave() {
        this.uploadZone.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadZone.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        this.addPhotos(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addPhotos(files);
        e.target.value = '';
    }

    async handleAudioSelect(e) {
        const file = e.target.files[0];
        if (file) {
            try {
                const arrayBuffer = await file.arrayBuffer();
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                this.audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                alert('배경음악이 설정되었습니다! 🎵');
            } catch (error) {
                console.error('Audio load error:', error);
                alert('오디오 파일을 불러올 수 없습니다.');
                this.audioInput.value = '';
                this.audioBuffer = null;
            }
        } else {
            this.audioBuffer = null;
        }
    }

    async addPhotos(files) {
        for (const file of files) {
            const img = await this.loadImage(file);
            this.photos.push({
                file,
                img,
                text: '',
                textPosition: 'bottom',
                textSize: 'medium',
                textColor: '#ffffff',
                textBgColor: '#000000',
                textBgOpacity: 50,
                // Random Ken Burns parameters
                zoomStart: 1.0 + Math.random() * 0.1, // 1.0 ~ 1.1
                zoomEnd: 1.1 + Math.random() * 0.2,   // 1.1 ~ 1.3
                panX: (Math.random() - 0.5) * 10,     // -5% ~ 5%
                panY: (Math.random() - 0.5) * 10      // -5% ~ 5%
            });
        }

        if (this.photos.length > 0) {
            this.uploadSection.style.display = 'none';
            this.editorSection.style.display = 'block';
            this.renderPhotoGrid();
        }
    }

    loadImage(file) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.src = URL.createObjectURL(file);
        });
    }

    // ===== Photo Grid =====
    renderPhotoGrid() {
        this.photoGrid.innerHTML = '';

        this.photos.forEach((photo, index) => {
            const card = document.createElement('div');
            card.className = 'photo-card';
            card.draggable = true;
            card.dataset.index = index;

            // Badges
            const isVideoStart = this.videoStartIndex === index;
            const isAudioStart = this.audioStartIndex === index;

            const textPreview = photo.text ? photo.text.substring(0, 30) + (photo.text.length > 30 ? '...' : '') : '텍스트 없음';

            card.innerHTML = `
                <div class="photo-card-number">${index + 1}</div>
                <div class="photo-card-badges">
                    <div class="status-badge ${isVideoStart ? 'active-start' : ''}" data-action="set-start" title="영상 시작 지점 설정">
                        ${isVideoStart ? '🎬 시작점' : '🎬 시작'}
                    </div>
                    <div class="status-badge ${isAudioStart ? 'active-audio' : ''}" data-action="set-audio" title="배경음악 시작 지점 설정">
                        ${isAudioStart ? '🎵 음악' : '🎵 음악'}
                    </div>
                </div>
                <img src="${photo.img.src}" alt="Photo ${index + 1}" class="photo-card-image ${this.imageFitSelect.value === 'cover' ? 'cover' : ''}">
                <div class="photo-card-content">
                    <div class="photo-card-text ${photo.text ? 'has-text' : ''}">${textPreview}</div>
                    <div class="photo-card-actions">
                        <button class="btn btn-secondary btn-small edit-text-btn" data-index="${index}">
                            ✏️ 텍스트
                        </button>
                        <button class="btn btn-danger btn-small delete-btn" data-index="${index}">
                            🗑️ 삭제
                        </button>
                    </div>
                </div>
            `;

            // Drag events
            card.addEventListener('dragstart', (e) => this.handleCardDragStart(e, index));
            card.addEventListener('dragend', () => this.handleCardDragEnd());
            card.addEventListener('dragover', (e) => this.handleCardDragOver(e));
            card.addEventListener('drop', (e) => this.handleCardDrop(e, index));

            card.addEventListener('drop', (e) => this.handleCardDrop(e, index));

            // Badge Clicks
            card.querySelector('[data-action="set-start"]').addEventListener('click', (e) => {
                e.stopPropagation();
                this.setVideoStartIndex(index);
            });

            card.querySelector('[data-action="set-audio"]').addEventListener('click', (e) => {
                e.stopPropagation();
                this.setAudioStartIndex(index);
            });

            // Button events
            card.querySelector('.edit-text-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.showTextModal(index);
            });

            card.querySelector('.delete-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.deletePhoto(index);
            });

            this.photoGrid.appendChild(card);
        });
    }

    // ===== Card Drag & Drop =====
    handleCardDragStart(e, index) {
        e.dataTransfer.setData('text/plain', index);
        e.target.classList.add('dragging');
    }

    handleCardDragEnd() {
        document.querySelectorAll('.photo-card').forEach(card => {
            card.classList.remove('dragging', 'drag-over');
        });
    }

    handleCardDragOver(e) {
        e.preventDefault();
        const card = e.target.closest('.photo-card');
        if (card && !card.classList.contains('dragging')) {
            card.classList.add('drag-over');
        }
    }

    handleCardDrop(e, targetIndex) {
        e.preventDefault();
        const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));

        if (sourceIndex !== targetIndex) {
            const [photo] = this.photos.splice(sourceIndex, 1);
            this.photos.splice(targetIndex, 0, photo);
            this.renderPhotoGrid();
        }
    }

    deletePhoto(index) {
        this.photos.splice(index, 1);

        if (this.photos.length === 0) {
            this.editorSection.style.display = 'none';
            this.uploadSection.style.display = 'block';
        } else {
            this.renderPhotoGrid();
        }
    }

    setVideoStartIndex(index) {
        this.videoStartIndex = index;
        this.renderPhotoGrid();
    }

    setAudioStartIndex(index) {
        this.audioStartIndex = index;
        this.renderPhotoGrid();
    }

    handleImageFitChange() {
        const fit = this.imageFitSelect.value;
        const images = document.querySelectorAll('.photo-card-image');
        images.forEach(img => {
            if (fit === 'cover') {
                img.classList.add('cover');
            } else {
                img.classList.remove('cover');
            }
        });
    }

    // ===== Text Modal =====
    showTextModal(index) {
        this.currentEditIndex = index;
        const photo = this.photos[index];

        this.slideText.value = photo.text;
        this.textPosition.value = photo.textPosition;
        this.textSize.value = photo.textSize;
        this.textColor.value = photo.textColor;
        this.textBgColor.value = photo.textBgColor;
        this.textBgOpacity.value = photo.textBgOpacity;

        this.textModal.classList.add('active');
    }

    hideTextModal() {
        this.textModal.classList.remove('active');
        this.currentEditIndex = null;
    }

    saveText() {
        if (this.currentEditIndex === null) return;

        const photo = this.photos[this.currentEditIndex];
        photo.text = this.slideText.value;
        photo.textPosition = this.textPosition.value;
        photo.textSize = this.textSize.value;
        photo.textColor = this.textColor.value;
        photo.textBgColor = this.textBgColor.value;
        photo.textBgOpacity = parseInt(this.textBgOpacity.value);

        this.hideTextModal();
        this.renderPhotoGrid();
    }

    // ===== Preview =====
    async showPreview() {
        if (this.photos.length === 0) return;

        const startIdx = this.videoStartIndex;
        if (startIdx >= this.photos.length) {
            this.videoStartIndex = 0; // reset if invalid
        }

        const previewPhotos = this.photos.slice(startIdx);

        this.previewModal.classList.add('active');

        const resolution = parseInt(this.resolutionSelect.value);
        const width = resolution === 1080 ? 1920 : 1280;
        const height = resolution;

        this.previewCanvas.width = width;
        this.previewCanvas.height = height;

        const ctx = this.previewCanvas.getContext('2d');
        const duration = parseInt(this.durationSelect.value) * 1000;
        const transition = this.transitionSelect.value;
        const motion = this.motionEffectSelect.value;
        const imageFit = this.imageFitSelect.value;

        // Setup audio preview if exists
        let audioSource = null;
        let audioContext = null;

        if (this.audioBuffer) {
            const audioStartIdx = this.audioStartIndex + 1; // 1-based logic used below
            // Calculate delay: (audioStartIdx - (startIdx + 1)) * slideDuration
            // Note: startIdx is 0-based index of array, UI inputs are 1-based.
            // If active playlist starts at photo 5 (startIdx 4), and audio starts at photo 7.
            // Delay is (7 - 5) * duration. 
            // If audio starts BEFORE video start (e.g. video starts at 5, audio at 1), we should offset audio start time.

            const currentVideoStartNum = startIdx + 1;
            const diff = audioStartIdx - currentVideoStartNum;
            const msPerSlide = duration; // approx

            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            audioSource = audioContext.createBufferSource();
            audioSource.buffer = this.audioBuffer;
            audioSource.connect(audioContext.destination);

            if (diff >= 0) {
                // Audio starts later
                audioSource.start(audioContext.currentTime + (diff * msPerSlide / 1000));
            } else {
                // Audio should have started earlier, play from offset
                const offset = Math.abs(diff) * msPerSlide / 1000;
                audioSource.start(0, offset % audioSource.buffer.duration);
            }
        }

        await this.playSlideshow(ctx, previewPhotos, width, height, duration, transition, motion, imageFit);

        if (audioSource) {
            try { audioSource.stop(); } catch (e) { }
            audioContext.close();
        }
    }

    hidePreview() {
        this.previewModal.classList.remove('active');
        this.stopSlideshow = true;
    }

    async playSlideshow(ctx, photos, width, height, duration, transition, motion, imageFit) {
        this.stopSlideshow = false;

        for (let i = 0; i < photos.length; i++) {
            if (this.stopSlideshow) break;

            const photo = photos[i];
            const nextPhoto = photos[i + 1];

            // Draw current slide
            // For preview, we animate the slide progress
            const slideFrames = (duration - (transition === 'none' ? 0 : 500)) / 16; // approx 60fps
            for (let f = 0; f <= slideFrames; f++) {
                if (this.stopSlideshow) break;
                const progress = f / slideFrames;
                this.drawSlide(ctx, photo, width, height, 1, progress, motion, imageFit);
                await this.wait(16);
            }

            if (this.stopSlideshow) break;

            // Transition to next slide
            if (nextPhoto && transition !== 'none') {
                await this.animateTransition(ctx, photo, nextPhoto, width, height, transition, motion, imageFit);
            }
        }

        // Loop back to first (of the filtered set)
        if (!this.stopSlideshow && photos.length > 0) {
            await this.playSlideshow(ctx, photos, width, height, duration, transition, motion, imageFit);
        }
    }

    drawSlide(ctx, photo, width, height, opacity, progress = 0, motion = 'static', imageFit = 'contain') {
        // Clear background with black to prevent flickering
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);

        ctx.globalAlpha = opacity;

        const img = photo.img;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        let dx = 0, dy = 0, dw = width, dh = height;

        if (motion === 'dynamic') {
            // Ken Burns Effect Calculation
            const scaleStart = photo.zoomStart || 1.0;
            const scaleEnd = photo.zoomEnd || 1.1;
            const currentScale = scaleStart + (scaleEnd - scaleStart) * progress;

            const panX = (photo.panX || 0) * progress;
            const panY = (photo.panY || 0) * progress;

            // Calculate cover dimensions
            const ratioW = width / img.width;
            const ratioH = height / img.height;
            const scaleBase = Math.max(ratioW, ratioH);

            const scaledW = img.width * scaleBase * currentScale;
            const scaledH = img.height * scaleBase * currentScale;

            const centerX = width / 2;
            const centerY = height / 2;

            dx = centerX - (scaledW / 2) + panX;
            dy = centerY - (scaledH / 2) + panY;
            dw = scaledW;
            dh = scaledH;

            // We use standard drawImage with destination coords for scaling/panning
            ctx.drawImage(img, dx, dy, dw, dh);

        } else {
            // Static Cover or Contain
            let scale;
            if (imageFit === 'contain') {
                scale = Math.min(width / photo.img.width, height / photo.img.height);
            } else {
                scale = Math.max(width / photo.img.width, height / photo.img.height);
            }

            const imgWidth = photo.img.width * scale;
            const imgHeight = photo.img.height * scale;
            const x = (width - imgWidth) / 2;
            const y = (height - imgHeight) / 2;
            ctx.drawImage(photo.img, x, y, imgWidth, imgHeight);
        }

        // Draw text if exists
        if (photo.text) {
            this.drawText(ctx, photo, width, height);
        }

        ctx.globalAlpha = 1;
    }

    drawText(ctx, photo, width, height) {
        const padding = 40;
        let fontSize;

        switch (photo.textSize) {
            case 'small': fontSize = height * 0.03; break;
            case 'large': fontSize = height * 0.06; break;
            default: fontSize = height * 0.045; break;
        }

        ctx.font = `600 ${fontSize}px "Noto Sans KR", sans-serif`;
        ctx.textAlign = 'center';

        const lines = this.wrapText(ctx, photo.text, width - padding * 2);
        const lineHeight = fontSize * 1.4;
        const totalHeight = lines.length * lineHeight;

        let startY;
        switch (photo.textPosition) {
            case 'top': startY = padding + fontSize; break;
            case 'center': startY = (height - totalHeight) / 2 + fontSize; break;
            default: startY = height - padding - totalHeight + fontSize; break;
        }

        // Draw background
        const bgPadding = 20;
        const bgHeight = totalHeight + bgPadding * 2;
        const bgY = startY - fontSize - bgPadding;

        ctx.fillStyle = photo.textBgColor + Math.round(photo.textBgOpacity * 2.55).toString(16).padStart(2, '0');
        ctx.fillRect(0, bgY, width, bgHeight);

        // Draw text
        ctx.fillStyle = photo.textColor;
        lines.forEach((line, i) => {
            ctx.fillText(line, width / 2, startY + i * lineHeight);
        });
    }

    wrapText(ctx, text, maxWidth) {
        const words = text.split('');
        const lines = [];
        let currentLine = '';

        for (const char of words) {
            const testLine = currentLine + char;
            const metrics = ctx.measureText(testLine);

            if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = char;
            } else {
                currentLine = testLine;
            }
        }

        if (currentLine) {
            lines.push(currentLine);
        }

        return lines;
    }

    async animateTransition(ctx, fromPhoto, toPhoto, width, height, type, motion, imageFit) {
        const frames = 30;
        const frameTime = 500 / frames;

        for (let i = 0; i <= frames; i++) {
            if (this.stopSlideshow) break;

            const progress = i / frames;

            switch (type) {
                case 'fade':
                    this.drawSlide(ctx, fromPhoto, width, height, 1 - progress, 1.0, motion, imageFit);
                    ctx.globalCompositeOperation = 'lighter';
                    this.drawSlide(ctx, toPhoto, width, height, progress, 0.0, motion, imageFit);
                    ctx.globalCompositeOperation = 'source-over';
                    break;

                case 'slide':
                    ctx.clearRect(0, 0, width, height);
                    ctx.save();
                    ctx.translate(-width * progress, 0);
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);
                    ctx.restore();
                    ctx.save();
                    ctx.translate(width * (1 - progress), 0);
                    this.drawSlide(ctx, toPhoto, width, height, 1, 0.0, motion, imageFit);
                    ctx.restore();
                    break;

                case 'zoom':
                    ctx.clearRect(0, 0, width, height);
                    ctx.save();
                    const scale = 1 + progress * 0.5;
                    ctx.translate(width / 2, height / 2);
                    ctx.scale(scale, scale);
                    ctx.globalAlpha = 1 - progress;
                    ctx.translate(-width / 2, -height / 2);
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);
                    ctx.restore();
                    this.drawSlide(ctx, toPhoto, width, height, progress, 0.0, motion, imageFit);
                    break;

                case 'pixelate':
                    const size = progress < 0.5 ?
                        1 + Math.floor(progress * 40) :
                        1 + Math.floor((1 - progress) * 40);

                    const w = Math.ceil(width / size);
                    const h = Math.ceil(height / size);

                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = w;
                    tempCanvas.height = h;
                    const tempCtx = tempCanvas.getContext('2d');

                    const currentP = progress < 0.5 ? fromPhoto : toPhoto;
                    const currentMotionP = progress < 0.5 ? 1.0 : 0.0;

                    this.drawSlide(tempCtx, currentP, w, h, 1, currentMotionP, motion, imageFit);

                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(tempCanvas, 0, 0, width, height);
                    ctx.imageSmoothingEnabled = true;
                    break;

                case 'circle':
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);

                    const maxRadius = Math.sqrt(width * width + height * height);
                    const radius = maxRadius * progress;

                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
                    ctx.clip();

                    this.drawSlide(ctx, toPhoto, width, height, 1, 0.0, motion, imageFit);
                    ctx.restore();
                    break;

                case 'heart':
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);

                    ctx.save();
                    ctx.beginPath();
                    // Heart shape scale animation
                    const scale2 = Math.max(width, height) * progress * 1.5; // Scale up
                    ctx.translate(width / 2, height / 2);
                    ctx.scale(scale2 / 100, scale2 / 100);
                    ctx.translate(-75, -75); // Center heart path

                    // Bezier heart
                    ctx.moveTo(75, 40);
                    ctx.bezierCurveTo(75, 37, 70, 25, 50, 25);
                    ctx.bezierCurveTo(20, 25, 20, 62.5, 20, 62.5);
                    ctx.bezierCurveTo(20, 80, 40, 102, 75, 120);
                    ctx.bezierCurveTo(110, 102, 130, 80, 130, 62.5);
                    ctx.bezierCurveTo(130, 62.5, 130, 25, 100, 25);
                    ctx.bezierCurveTo(85, 25, 75, 37, 75, 40);
                    ctx.fill();

                    ctx.clip(); // Clip to heart

                    // Reset transform for image drawing (needs absolute coords)
                    ctx.setTransform(1, 0, 0, 1, 0, 0);
                    this.drawSlide(ctx, toPhoto, width, height, 1, 0.0, motion, imageFit);
                    ctx.restore();
                    break;

                case 'curtain':
                    // From image
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);

                    // To image (reveal from behind/center?) 
                    // Let's do: Split FROM image and open.
                    // Actually simpler: "To" image is background, "From" image splits.

                    // Draw To image as background
                    this.drawSlide(ctx, toPhoto, width, height, 1, 0.0, motion, imageFit);

                    // Draw From image halves on top moving out
                    const xOffset = width / 2 * progress;

                    ctx.save();
                    // Left half
                    ctx.beginPath();
                    ctx.rect(0 - xOffset, 0, width / 2, height);
                    ctx.clip();
                    // We need to draw the From photo, but shift it left? No, we simply draw it and clip it?
                    // Simpler: Draw left half of From Image moving left
                    // BUT drawSlide draws full image. We need to render From image to canvas, then cut?
                    // Let's use clipping.

                    ctx.setTransform(1, 0, 0, 1, -xOffset, 0);
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);
                    ctx.restore();

                    ctx.save();
                    // Right half
                    ctx.beginPath();
                    ctx.rect(width / 2 + xOffset, 0, width / 2, height);
                    ctx.clip();
                    ctx.setTransform(1, 0, 0, 1, xOffset, 0);
                    this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);
                    ctx.restore();
                    break;

                case 'glitch':
                    // Random glitches
                    if (Math.random() > 0.5) {
                        this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);
                    } else {
                        this.drawSlide(ctx, toPhoto, width, height, 1, 0.0, motion, imageFit);
                    }

                    // RGB split
                    const shift = (Math.random() - 0.5) * 50;
                    const imgData = ctx.getImageData(0, 0, width, height);
                    // This is too heavy (getImageData) for JS animation loop probably?
                    // Let's do simplified glitch: Draw slices.

                    const slices = 10;
                    const hSlice = height / slices;
                    for (let s = 0; s < slices; s++) {
                        if (Math.random() > 0.7) continue;
                        const xShift = (Math.random() - 0.5) * 100;
                        const sy = s * hSlice;

                        // We can't easily shift already drawn pixels without context manipulation.
                        // Efficient glitch: Just draw random strips of TO image over FROM image?
                        // Or draw random color rectangles.

                        ctx.fillStyle = `rgba(${Math.random() * 255},${Math.random() * 255},${Math.random() * 255}, 0.3)`;
                        ctx.fillRect(0, sy, width, hSlice);
                    }
                    break;

                case 'swap':
                    // 3D Flip effect (simulated with scaling X)
                    // 0 -> 0.5: Scale down X of From
                    // 0.5 -> 1: Scale up X of To

                    ctx.clearRect(0, 0, width, height);
                    const center = width / 2;

                    if (progress < 0.5) {
                        const p = progress * 2; // 0 to 1
                        const wScale = 1 - p;
                        ctx.save();
                        ctx.translate(center, 0);
                        ctx.scale(wScale, 1);
                        ctx.translate(-center, 0);
                        this.drawSlide(ctx, fromPhoto, width, height, 1, 1.0, motion, imageFit);
                        ctx.restore();
                    } else {
                        const p = (progress - 0.5) * 2; // 0 to 1
                        const wScale = p;
                        ctx.save();
                        ctx.translate(center, 0);
                        ctx.scale(wScale, 1);
                        ctx.translate(-center, 0);
                        this.drawSlide(ctx, toPhoto, width, height, 1, 0.0, motion, imageFit);
                        ctx.restore();
                    }
                    break;
            }

            await this.wait(frameTime);
        }
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ===== Video Generation =====
    async generateVideo() {
        if (this.photos.length === 0 || this.isGenerating) return;

        const startIdx = this.videoStartIndex;
        if (startIdx >= this.photos.length) {
            this.videoStartIndex = 0;
        }

        const activePhotos = this.photos.slice(startIdx);

        this.isGenerating = true;
        this.progressModal.classList.add('active');
        this.updateProgress(0);

        try {
            const resolution = parseInt(this.resolutionSelect.value);
            const width = resolution === 1080 ? 1920 : 1280;
            const height = resolution;
            const duration = parseInt(this.durationSelect.value) * 1000;
            const transition = this.transitionSelect.value;
            const motion = this.motionEffectSelect.value;
            const imageFit = this.imageFitSelect.value;
            const fps = 30;

            // Create offscreen canvas
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            // Prepare Audio
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const dest = audioContext.createMediaStreamDestination();
            let audioSource = null;

            if (this.audioBuffer) {
                const audioStartIdx = this.audioStartIndex + 1;
                const currentVideoStartNum = startIdx + 1;
                const diff = audioStartIdx - currentVideoStartNum;
                const msPerSlide = duration; // transition time ignored for sync simplification, or add 500ms?
                // Let's assume duration includes transition roughly.

                audioSource = audioContext.createBufferSource();
                audioSource.buffer = this.audioBuffer;
                audioSource.connect(dest);
                audioSource.loop = true; // Loop audio for video

                // Calculate Start Time relative to Video Start (t=0)
                if (diff >= 0) {
                    // Audio starts later in the video
                    const delaySec = (diff * msPerSlide) / 1000;
                    audioSource.start(audioContext.currentTime + delaySec); // Start in future
                    // Note: audioContext.currentTime runs in real-time. 
                    // MediaRecorder records real-time stream. So this sync works.
                } else {
                    // Audio should have started earlier
                    const offset = Math.abs(diff) * msPerSlide / 1000;
                    audioSource.start(0, offset % audioSource.buffer.duration);
                }
            }

            // Capture stream
            const videoStream = canvas.captureStream(fps);

            // Combine tracks
            const combinedStream = new MediaStream([
                ...videoStream.getVideoTracks(),
                ...dest.stream.getAudioTracks()
            ]);

            // Determine supported mime type
            let mimeType = 'video/webm';
            const types = [
                'video/webm;codecs=vp9',
                'video/webm;codecs=vp8',
                'video/webm;codecs=h264',
                'video/webm',
                'video/mp4'
            ];

            for (const type of types) {
                if (MediaRecorder.isTypeSupported(type)) {
                    mimeType = type;
                    console.log(`Using mime type: ${type}`);
                    break;
                }
            }

            const mediaRecorder = new MediaRecorder(combinedStream, {
                mimeType: mimeType,
                videoBitsPerSecond: 8000000
            });

            const chunks = [];
            mediaRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    chunks.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: mimeType });

                if (audioSource) {
                    audioSource.stop();
                    audioContext.close();
                }

                if (blob.size === 0) {
                    alert('생성된 영상 데이터가 없습니다. 브라우저 호환성 문제일 수 있습니다.');
                } else {
                    this.downloadVideo(blob, mimeType);
                }
                this.progressModal.classList.remove('active');
                this.isGenerating = false;
            };

            mediaRecorder.start();

            // Render all slides
            const totalFrames = activePhotos.length * (duration / 1000 * fps);
            let currentFrame = 0;

            for (let i = 0; i < activePhotos.length; i++) {
                const photo = activePhotos[i];
                const nextPhoto = activePhotos[i + 1] || (activePhotos.length > 1 ? activePhotos[0] : null);

                // Draw slide frames
                const slideFrames = (duration - (transition === 'none' ? 0 : 500)) / 1000 * fps;

                for (let f = 0; f < slideFrames; f++) {
                    const progress = f / slideFrames;
                    this.drawSlide(ctx, photo, width, height, 1, progress, motion, imageFit);
                    await this.wait(1000 / fps);
                    currentFrame++;
                    this.updateProgress(Math.min(99, (currentFrame / totalFrames) * 100)); // Cap at 99
                }

                // Transition frames
                if (nextPhoto && transition !== 'none') {
                    // Transition animation
                    await this.animateTransition(ctx, photo, nextPhoto, width, height, transition, motion, imageFit);
                }
            }

            // Wait a bit
            await this.wait(500);
            mediaRecorder.stop();

        } catch (error) {
            console.error('Video generation error:', error);
            alert(`영상 생성 오류: ${error.message}\nChrome 또는 Edge 브라우저 사용을 권장합니다.`);
            this.progressModal.classList.remove('active');
            this.isGenerating = false;
        }
    }

    updateProgress(percent) {
        this.progressFill.style.width = `${percent}%`;
        this.progressText.textContent = `${Math.round(percent)}%`;
    }

    downloadVideo(blob, mimeType) {
        const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `slideshow_${Date.now()}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    new PhotoToVideoApp();
});
