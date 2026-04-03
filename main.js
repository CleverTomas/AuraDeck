document.addEventListener('DOMContentLoaded', () => {
    const turntable = document.querySelector('.turntable');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const audioUpload = document.getElementById('audioUpload');
    const albumLabel = document.getElementById('albumLabel');
    const powerBtn = document.getElementById('powerBtn');
    const needle = document.querySelector('.needle');
    const vinyl = document.querySelector('.vinyl');

    let audio = new Audio();
    let isPlaying = false;
    let audioContext, analyser, source, dataArray;

    const setupAudioContext = () => {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            source = audioContext.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(audioContext.destination);
            analyser.fftSize = 256;
            const bufferLength = analyser.frequencyBinCount;
            dataArray = new Uint8Array(bufferLength);
            animate();
        }
    };

    const animate = () => {
        if (isPlaying && analyser) {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for(let i=0; i<5; i++) sum += dataArray[i];
            const avgBass = sum / 5;

            const scale = 1 + (avgBass / 255) * 0.08;
            albumLabel.style.transform = `scale(${scale})`;

            // Shake the needle slightly
            const shake = (avgBass / 255) * 3;
            needle.style.transform = `translateX(${Math.random() * shake - shake/2}px)`;

            // Subtle glow pulse on the vinyl based on bass
            const glow = (avgBass / 255) * 20;
            vinyl.style.boxShadow = `0 10px 30px rgba(0,0,0,0.4), 0 0 ${glow}px var(--accent-color)`;
        }
        requestAnimationFrame(animate);
    };

    const togglePlay = () => {
        if (!audio.src) return;
        setupAudioContext();

        if (isPlaying) {
            audio.pause();
            turntable.classList.remove('playing');
            powerBtn.classList.remove('active');
            playPauseBtn.textContent = 'Play';
        } else {
            audio.play();
            turntable.classList.add('playing');
            powerBtn.classList.add('active');
            playPauseBtn.textContent = 'Pause';
            if (audioContext && audioContext.state === 'suspended') {
                audioContext.resume();
            }
        }
        isPlaying = !isPlaying;
    };

    playPauseBtn.addEventListener('click', togglePlay);
    powerBtn.addEventListener('click', togglePlay);

    audioUpload.addEventListener('change', (e) => {
        const files = e.target.files;
        for (const file of files) {
            if (file.type.startsWith('audio/')) {
                const url = URL.createObjectURL(file);
                audio.src = url;
            } else if (file.type.startsWith('image/')) {
                const url = URL.createObjectURL(file);
                albumLabel.style.backgroundImage = `url(${url})`;
                extractColor(url);
            }
        }
    });

    function extractColor(imageUrl) {
        const img = new Image();
        img.src = imageUrl;
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const colorThief = new ColorThief();
            const color = colorThief.getColor(img);
            const rgbColor = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
            document.documentElement.style.setProperty('--accent-color', rgbColor);
            console.log('Main color extracted:', rgbColor);
        };
    }
});
