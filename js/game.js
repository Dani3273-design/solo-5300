const Game = {
    config: {
        type: Phaser.AUTO,
        width: 1000,
        height: 1000,
        parent: 'game-container',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 300 },
                debug: false
            }
        },
        scene: {
            preload: preload,
            create: create,
            update: update
        }
    },
    
    state: {
        isPlaying: false,
        score: 0,
        jumpCount: 0,
        maxJumpsPerScene: 40,
        currentScene: null,
        scenes: ['sky', 'land', 'ocean'],
        bird: null,
        obstacles: null,
        obstacleTimer: null,
        cursors: null,
        background: null
    },
    
    sceneConfigs: {
        sky: {
            name: '天空',
            backgroundColor: '#87CEEB',
            obstacleType: 'cloud',
            obstacleColor: 0xFFFFFF,
            birdColor: 0xFFD700,
            groundColor: 0x90EE90
        },
        land: {
            name: '大地',
            backgroundColor: '#8B4513',
            obstacleType: 'pipe',
            obstacleColor: 0x228B22,
            birdColor: 0xFF6347,
            groundColor: 0x654321
        },
        ocean: {
            name: '海洋',
            backgroundColor: '#1E90FF',
            obstacleType: 'wave',
            obstacleColor: 0x00BFFF,
            birdColor: 0xFF69B4,
            groundColor: 0x000080
        }
    },
    
    init: function() {
        this.game = new Phaser.Game(this.config);
        window.gameInstance = this;
    },
    
    restartGame: function() {
        this.state.isPlaying = false;
        this.state.score = 0;
        this.state.jumpCount = 0;
        
        if (this.state.obstacleTimer) {
            this.state.obstacleTimer.remove();
        }
        
        if (PageController) {
            PageController.updateScore(0);
            PageController.updateJumpCounter(0, this.state.maxJumpsPerScene);
            PageController.hideStartScreen();
        }
        
        this.game.scene.restart();
    },
    
    startGame: function() {
        this.state.isPlaying = true;
        
        if (PageController) {
            PageController.hideStartScreen();
        }
        
        this.startObstacleTimer();
    },
    
    jump: function() {
        if (!this.state.isPlaying) {
            this.startGame();
            return;
        }
        
        if (this.state.bird && this.state.bird.active) {
            this.state.bird.setVelocityY(-250);
            this.state.jumpCount++;
            
            if (PageController) {
                PageController.updateJumpCounter(this.state.jumpCount, this.state.maxJumpsPerScene);
            }
            
            if (this.state.jumpCount >= this.state.maxJumpsPerScene) {
                this.switchScene();
            }
        }
    },
    
    switchScene: function() {
        this.state.jumpCount = 0;
        
        if (PageController) {
            PageController.updateJumpCounter(0, this.state.maxJumpsPerScene);
        }
        
        const currentIndex = this.state.scenes.indexOf(this.state.currentScene);
        let nextIndex;
        
        do {
            nextIndex = Math.floor(Math.random() * this.state.scenes.length);
        } while (nextIndex === currentIndex);
        
        const nextScene = this.state.scenes[nextIndex];
        
        const self = this;
        if (PageController) {
            PageController.startSceneTransition(function() {
                self.applySceneConfig(nextScene);
            });
        } else {
            this.applySceneConfig(nextScene);
        }
    },
    
    applySceneConfig: function(sceneName) {
        this.state.currentScene = sceneName;
        const config = this.sceneConfigs[sceneName];
        
        if (this.state.background) {
            this.state.background.fillColor = Phaser.Display.Color.ValueToColor(config.backgroundColor).color;
        }
        
        if (this.state.bird) {
            this.state.bird.fillColor = config.birdColor;
        }
        
        if (PageController) {
            PageController.updateSceneInfo(config.name);
        }
    },
    
    createObstacle: function() {
        if (!this.state.isPlaying) return;
        
        const scene = this.game.scene.scenes[0];
        const config = this.sceneConfigs[this.state.currentScene];
        
        const gap = 200;
        const gapPosition = Math.floor(Math.random() * (this.config.height - gap - 100)) + 50;
        
        if (config.obstacleType === 'pipe') {
            const topPipe = scene.add.rectangle(
                this.config.width + 50,
                gapPosition / 2,
                80,
                gapPosition,
                config.obstacleColor
            );
            topPipe.setOrigin(0.5, 0.5);
            scene.physics.add.existing(topPipe);
            topPipe.body.setImmovable(true);
            topPipe.body.allowGravity = false;
            topPipe.body.setVelocityX(-150);
            this.state.obstacles.add(topPipe);
            
            const bottomPipeY = gapPosition + gap;
            const bottomPipeHeight = this.config.height - bottomPipeY;
            const bottomPipe = scene.add.rectangle(
                this.config.width + 50,
                bottomPipeY + bottomPipeHeight / 2,
                80,
                bottomPipeHeight,
                config.obstacleColor
            );
            bottomPipe.setOrigin(0.5, 0.5);
            scene.physics.add.existing(bottomPipe);
            bottomPipe.body.setImmovable(true);
            bottomPipe.body.allowGravity = false;
            bottomPipe.body.setVelocityX(-150);
            this.state.obstacles.add(bottomPipe);
            
        } else if (config.obstacleType === 'cloud') {
            const topCloud = scene.add.ellipse(
                this.config.width + 50,
                gapPosition / 2,
                120,
                gapPosition,
                config.obstacleColor
            );
            topCloud.setOrigin(0.5, 0.5);
            scene.physics.add.existing(topCloud);
            topCloud.body.setImmovable(true);
            topCloud.body.allowGravity = false;
            topCloud.body.setVelocityX(-150);
            this.state.obstacles.add(topCloud);
            
            const bottomCloudY = gapPosition + gap;
            const bottomCloudHeight = this.config.height - bottomCloudY;
            const bottomCloud = scene.add.ellipse(
                this.config.width + 50,
                bottomCloudY + bottomCloudHeight / 2,
                120,
                bottomCloudHeight,
                config.obstacleColor
            );
            bottomCloud.setOrigin(0.5, 0.5);
            scene.physics.add.existing(bottomCloud);
            bottomCloud.body.setImmovable(true);
            bottomCloud.body.allowGravity = false;
            bottomCloud.body.setVelocityX(-150);
            this.state.obstacles.add(bottomCloud);
            
        } else if (config.obstacleType === 'wave') {
            const topWave = scene.add.polygon(
                this.config.width + 50,
                gapPosition / 2,
                [0, 0, 60, -20, 120, 0, 120, gapPosition, 60, gapPosition - 20, 0, gapPosition],
                config.obstacleColor
            );
            topWave.setOrigin(0.5, 0.5);
            scene.physics.add.existing(topWave);
            topWave.body.setImmovable(true);
            topWave.body.allowGravity = false;
            topWave.body.setVelocityX(-150);
            this.state.obstacles.add(topWave);
            
            const bottomWaveY = gapPosition + gap;
            const bottomWaveHeight = this.config.height - bottomWaveY;
            const bottomWave = scene.add.polygon(
                this.config.width + 50,
                bottomWaveY + bottomWaveHeight / 2,
                [0, 0, 60, -20, 120, 0, 120, bottomWaveHeight, 60, bottomWaveHeight - 20, 0, bottomWaveHeight],
                config.obstacleColor
            );
            bottomWave.setOrigin(0.5, 0.5);
            scene.physics.add.existing(bottomWave);
            bottomWave.body.setImmovable(true);
            bottomWave.body.allowGravity = false;
            bottomWave.body.setVelocityX(-150);
            this.state.obstacles.add(bottomWave);
        }
    },
    
    startObstacleTimer: function() {
        const scene = this.game.scene.scenes[0];
        this.state.obstacleTimer = scene.time.addEvent({
            delay: 1500,
            callback: this.createObstacle,
            callbackScope: this,
            loop: true
        });
    },
    
    checkCollision: function() {
        this.state.isPlaying = false;
        
        if (this.state.obstacleTimer) {
            this.state.obstacleTimer.remove();
        }
        
        if (PageController) {
            PageController.showGameOver(this.state.score);
        }
    },
    
    updateScore: function() {
        this.state.score++;
        if (PageController) {
            PageController.updateScore(this.state.score);
        }
    }
};

let gameInstance;

function preload() {
    gameInstance = Game;
}

function create() {
    const scene = this;
    
    gameInstance.state.currentScene = 'sky';
    const config = gameInstance.sceneConfigs[gameInstance.state.currentScene];
    
    gameInstance.state.background = scene.add.rectangle(
        500, 500,
        gameInstance.config.width,
        gameInstance.config.height,
        Phaser.Display.Color.ValueToColor(config.backgroundColor).color
    );
    
    gameInstance.state.bird = scene.add.circle(
        200,
        gameInstance.config.height / 2,
        25,
        config.birdColor
    );
    scene.physics.add.existing(gameInstance.state.bird);
    gameInstance.state.bird.body.setCollideWorldBounds(true);
    
    gameInstance.state.obstacles = scene.physics.add.group();
    
    scene.physics.add.collider(
        gameInstance.state.bird,
        gameInstance.state.obstacles,
        gameInstance.checkCollision,
        null,
        gameInstance
    );
    
    gameInstance.state.cursors = scene.input.keyboard.createCursorKeys();
    
    scene.input.keyboard.on('keydown', function(event) {
        if (/^[a-zA-Z]$/.test(event.key) || event.key === ' ') {
            gameInstance.jump();
        }
    });
    
    scene.input.on('pointerdown', function() {
        gameInstance.jump();
    });
    
    if (PageController) {
        PageController.updateSceneInfo(config.name);
        PageController.updateScore(0);
        PageController.updateJumpCounter(0, gameInstance.state.maxJumpsPerScene);
    }
}

function update() {
    if (!gameInstance.state.isPlaying) return;
    
    const bird = gameInstance.state.bird;
    
    if (bird.body.velocity.y > 0) {
        bird.angle = Math.min(90, bird.angle + 2);
    } else {
        bird.angle = -25;
    }
    
    if (bird.y <= 0 || bird.y >= gameInstance.config.height) {
        gameInstance.checkCollision();
    }
    
    gameInstance.state.obstacles.getChildren().forEach(function(obstacle) {
        if (obstacle.x < -100) {
            obstacle.destroy();
            gameInstance.updateScore();
        }
    });
}

Game.init();
