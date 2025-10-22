
const sounds = {
    lane0: new Audio('sounds/the-sound-of-the-note-do.mp3'),
    lane1: new Audio('sounds/fa-note-sound.mp3'),
    lane2: new Audio('sounds/the-sound-of-the-note-mi.mp3'),
    lane3: new Audio('sounds/re-note-sound.mp3'),
    miss: new Audio('sounds/deletion-sound.mp3')
};

function playSound(laneIndex) {
    const sound = sounds[`lane${laneIndex}`];
    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(err => console.log('Ошибка воспроизведения:', err));
    }
}

function playMissSound() {
    if (sounds.miss) {
        sounds.miss.currentTime = 0;
        sounds.miss.play().catch(err => console.log('Ошибка воспроизведения:', err));
    }
}
        
       

        const game = {
            score: 0,
            lives: 5,
            currentLevel: 1,
            isPlaying: false,
            tiles: [],
            animationId: null,
            lastSpawnTime: 0,
            
            levels: {
                1: { speed: 2, spawnRate: 1500, name: 'Легко', targetScore: 20 },
                2: { speed: 3.5, spawnRate: 1000, name: 'Средне', targetScore: 30 },
                3: { speed: 5, spawnRate: 700, name: 'Сложно', targetScore: 40 }
            }
        };

        const elements = {
            mainMenu: document.getElementById('mainMenu'),
            gameScreen: document.getElementById('gameScreen'),
            score: document.getElementById('score'),
            lives: document.getElementById('lives'),
            currentLevel: document.getElementById('currentLevel'),
            gameOverScreen: document.getElementById('gameOverScreen'),
            gameOverTitle: document.getElementById('gameOverTitle'),
            finalScore: document.getElementById('finalScore'),
            restartBtn: document.getElementById('restartBtn'),
            menuBtn: document.getElementById('menuBtn'),
            backBtn: document.getElementById('backBtn'),
            lanesContainer: document.getElementById('lanesContainer'),
            lanes: document.querySelectorAll('.lane'),
            levelCards: document.querySelectorAll('.level-card')
        };

        function createTile() {
            const laneIndex = Math.floor(Math.random() * 4);
            const lane = elements.lanes[laneIndex];
            const tile = document.createElement('div');
            
            tile.className = 'tile';
            tile.style.top = '-120px';
            tile.dataset.lane = laneIndex;
            tile.dataset.hit = 'false';
            
            lane.appendChild(tile);
            game.tiles.push({ element: tile, lane: laneIndex, hit: false });
        }

        function updateTiles() {
            const currentTime = Date.now();
            const levelConfig = game.levels[game.currentLevel];
            
            if (currentTime - game.lastSpawnTime > levelConfig.spawnRate) {
                createTile();
                game.lastSpawnTime = currentTime;
            }

            game.tiles.forEach((tile, index) => {
                const currentTop = parseFloat(tile.element.style.top);
                const newTop = currentTop + levelConfig.speed;
                
                tile.element.style.top = newTop + 'px';
                
                if (newTop > 600 && !tile.hit) {
                    tile.element.classList.add('missed');
                    game.lives--;
                    updateLives();
                    tile.hit = true;
                    
                    setTimeout(() => {
                        tile.element.remove();
                        game.tiles.splice(index, 1);
                    }, 200);
                    
                    if (game.lives <= 0) {
                        endGame(false);
                    }
                } else if (newTop > 700) {
                    tile.element.remove();
                    game.tiles.splice(index, 1);
                }
            });

            if (game.isPlaying) {
                game.animationId = requestAnimationFrame(updateTiles);
            }
        }

        function handleLaneClick(laneIndex) {
            if (!game.isPlaying) return;

            const lane = elements.lanes[laneIndex];
            
            // Проверяем есть ли плитки в зоне попадания
            const clickableTiles = game.tiles.filter(tile => 
                tile.lane === laneIndex && 
                !tile.hit &&
                parseFloat(tile.element.style.top) > 400 &&
                parseFloat(tile.element.style.top) < 600
            );
            
            if (clickableTiles.length > 0) {
                // Успешное попадание
                lane.classList.add('pressed');
                setTimeout(() => lane.classList.remove('pressed'), 150);
                
                const tile = clickableTiles[0];
                tile.hit = true;
                tile.element.classList.add('hit');
                game.score++;
                updateScore();
                
                // Проверка на победу
                const levelConfig = game.levels[game.currentLevel];
                if (game.score >= levelConfig.targetScore) {
                    endGame(true);
                }
                
               
                playSound(laneIndex);
                
                
                setTimeout(() => {
                    tile.element.remove();
                }, 200);
            } else {
                // Промах - нажали не в момент
                lane.classList.add('miss-feedback');
                setTimeout(() => lane.classList.remove('miss-feedback'), 200);
                
                game.lives--;
                updateLives();
                
              
                playMissSound();
                
                
                if (game.lives <= 0) {
                    endGame(false);
                }
            }
        }

        function updateScore() {
            elements.score.textContent = game.score;
        }

        function updateLives() {
            elements.lives.textContent = game.lives;
        }

        function startGame(level) {
            backgroundMusic.pause();
            game.isPlaying = false;
            if (game.animationId) {
                cancelAnimationFrame(game.animationId);
                game.animationId = null;
            }
            
            // Удаление всех существующих плиток
            game.tiles.forEach(tile => {
                if (tile.element && tile.element.parentNode) {
                    tile.element.remove();
                }
            });
            game.tiles = [];
            
            // Очистка всех дорожек
            elements.lanes.forEach(lane => {
                lane.innerHTML = '';
            });
            
            // Установка уровня
            game.currentLevel = level;
            elements.currentLevel.textContent = game.levels[level].name;
            
            // Сброс параметров игры
            game.score = 0;
            game.lives = 5;
            game.lastSpawnTime = Date.now();
            
            updateScore();
            updateLives();
            
            // Переключение экранов
            elements.mainMenu.classList.add('hidden');
            elements.gameScreen.classList.add('active');
            elements.gameOverScreen.classList.add('hidden');
            
            // Небольшая задержка перед началом
            setTimeout(() => {
                game.isPlaying = true;
                updateTiles();
            }, 100);
        }

        function endGame(victory = false) {
            game.isPlaying = false;
            cancelAnimationFrame(game.animationId);
            
            elements.finalScore.textContent = game.score;
            
            if (victory) {
                elements.gameOverTitle.textContent = '🎉 Победа!';
                elements.gameOverScreen.classList.add('victory');
            } else {
                elements.gameOverTitle.textContent = 'Игра окончена!';
                elements.gameOverScreen.classList.remove('victory');
            }
            
            elements.gameOverScreen.classList.remove('hidden');
        }

        function goToMenu() {
           
          
            game.isPlaying = false;
            if (game.animationId) {
                cancelAnimationFrame(game.animationId);
                game.animationId = null;
            }
            
            // Удаление всех плиток
            game.tiles.forEach(tile => {
                if (tile.element && tile.element.parentNode) {
                    tile.element.remove();
                }
            });
            game.tiles = [];
            
            // Очистка всех дорожек
            elements.lanes.forEach(lane => {
                lane.innerHTML = '';
            });
            
            // Сброс параметров
            game.score = 0;
            game.lives = 5;
            updateScore();
            updateLives();
            
            // Переключение экранов
            elements.gameScreen.classList.remove('active');
            elements.mainMenu.classList.remove('hidden');
            elements.gameOverScreen.classList.add('hidden');

            // Воспроизведение музыки заново при возврате в меню
            if (isMusicOn) {
                backgroundMusic.currentTime = 0;
                backgroundMusic.play().catch(err => console.warn('Ошибка при повторном запуске музыки:', err));
                }


            
        }

        // Обработчики событий
        elements.levelCards.forEach(card => {
            card.addEventListener('click', () => {
                const level = parseInt(card.dataset.level);
                startGame(level);
            });
        });

        elements.lanes.forEach((lane, index) => {
            lane.addEventListener('click', () => handleLaneClick(index));
        });

        elements.restartBtn.addEventListener('click', () => {
            startGame(game.currentLevel);
        });

        elements.menuBtn.addEventListener('click', goToMenu);
        elements.backBtn.addEventListener('click', goToMenu);

        document.addEventListener('keydown', (e) => {
            if (!game.isPlaying) return;
            
            const keyMap = { 'a': 0, 's': 1, 'd': 2, 'f': 3 };
            const laneIndex = keyMap[e.key.toLowerCase()];
            
            if (laneIndex !== undefined) {
                handleLaneClick(laneIndex);
            }
        });

        
const backgroundMusic = document.getElementById('backgroundMusic');
const soundToggle = document.getElementById('soundToggle');
const soundIcon = document.getElementById('soundIcon');
let isMusicOn = false;

soundToggle.addEventListener('click', () => {
    if (isMusicOn) {
        backgroundMusic.pause();
        soundIcon.src = 'png-transparent-musical-note-musical-notation-eighth-note-music-notes-miscellaneous-monochrome-lyrics-thumbnail-removebg-preview.png';
        isMusicOn = false;
    } else {
        backgroundMusic.currentTime = 0;
        backgroundMusic.volume = 0.3;
        backgroundMusic.play().catch(err => console.warn("Ошибка воспроизведения:", err));
        soundIcon.src = 'png-transparent-emoji-musical-note-sport-symbol-graduation-quarter-deduction-teal-logo-number-thumbnail-removebg-preview.png';
        isMusicOn = true;
    }
});

