const GameConfig = {
    width: 1000,
    height: 1000,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 600 },
            debug: false
        }
    }
};

const SceneConfigs = {
    sky: {
        name: '天空',
        skyTopColor: '#4FC3F7',
        skyBottomColor: '#E1F5FE',
        obstacleType: 'cloud',
        obstacleColor: 0xFFFFFF,
        birdMainColor: 0xFFD700,
        birdWingColor: 0xFFA000,
        birdBeakColor: 0xFF6347,
        groundColor: 0x90EE90,
        groundLineColor: 0x228B22
    },
    land: {
        name: '大地',
        skyTopColor: '#87CEEB',
        skyBottomColor: '#98D8C8',
        obstacleType: 'pipe',
        obstacleColor: 0x228B22,
        obstacleHighlight: 0x32CD32,
        birdMainColor: 0xFF6347,
        birdWingColor: 0xDC143C,
        birdBeakColor: 0xFFD700,
        groundColor: 0xD2691E,
        groundLineColor: 0x8B4513
    },
    ocean: {
        name: '海洋',
        skyTopColor: '#1565C0',
        skyBottomColor: '#42A5F5',
        obstacleType: 'wave',
        obstacleColor: 0x00BFFF,
        obstacleHighlight: 0xE0F7FA,
        birdMainColor: 0xFF69B4,
        birdWingColor: 0xFF1493,
        birdBeakColor: 0xFFD700,
        groundColor: 0x006994,
        groundLineColor: 0x003366
    }
};

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        
        this.isPlaying = false;
        this.score = 0;
        this.jumpCount = 0;
        this.maxJumpsPerScene = 40;
        this.currentScene = 'sky';
        this.scenes = ['sky', 'land', 'ocean'];
        
        this.birdPhysics = null;
        this.birdContainer = null;
        this.obstacles = null;
        this.obstacleTimer = null;
        this.wingAnimationTimer = null;
        this.wingState = 'middle';
        
        this.backgroundLayers = [];
    }
    
    preload() {
    }
    
    create() {
        this.currentScene = 'sky';
        const config = SceneConfigs[this.currentScene];
        
        this.createBackground();
        
        this.birdPhysics = this.add.rectangle(200, GameConfig.height / 2, 40, 36);
        this.physics.add.existing(this.birdPhysics);
        this.birdPhysics.body.setCollideWorldBounds(true);
        this.birdPhysics.visible = false;
        
        this.birdContainer = this.add.container(0, 0);
        this.createBirdGraphics();
        
        this.obstacles = this.physics.add.group();
        
        this.physics.add.collider(
            this.birdPhysics,
            this.obstacles,
            this.checkCollision,
            null,
            this
        );
        
        this.input.keyboard.on('keydown', function(event) {
            if (/^[a-zA-Z]$/.test(event.key) || event.key === ' ') {
                this.jump();
            }
        }, this);
        
        this.input.on('pointerdown', function() {
            this.jump();
        }, this);
        
        if (window.PageController) {
            window.PageController.updateSceneInfo(config.name);
            window.PageController.updateScore(0);
            window.PageController.updateJumpCounter(0, this.maxJumpsPerScene);
        }
    }
    
    update() {
        if (this.birdPhysics && this.birdContainer) {
            this.updateBirdGraphics();
        }
        
        if (!this.isPlaying) return;
        
        const bird = this.birdPhysics;
        
        if (bird.body.velocity.y > 0) {
            bird.angle = Math.min(90, bird.angle + 3);
        } else {
            bird.angle = -25;
        }
        
        if (bird.y <= 0 || bird.y >= GameConfig.height - 80) {
            this.checkCollision();
        }
        
        this.obstacles.getChildren().forEach(function(obstacle) {
            if (obstacle._graphics) {
                obstacle._graphics.x = obstacle.x;
                obstacle._graphics.y = obstacle.y;
            }
            
            if (obstacle.x < -150) {
                if (obstacle._graphics && obstacle._graphics.destroy) {
                    obstacle._graphics.destroy();
                }
                obstacle.destroy();
                this.updateScore();
            }
        }, this);
    }
    
    createBackground() {
        const config = SceneConfigs[this.currentScene];
        
        const skyGradient = this.add.graphics();
        
        const gradientHeight = GameConfig.height;
        const steps = 50;
        
        for (let i = 0; i < steps; i++) {
            const progress = i / steps;
            const color = this.lerpColor(config.skyTopColor, config.skyBottomColor, progress);
            const y = (gradientHeight / steps) * i;
            const height = (gradientHeight / steps) + 1;
            
            skyGradient.fillStyle(color, 1);
            skyGradient.fillRect(0, y, GameConfig.width, height);
        }
        
        this.backgroundLayers.push(skyGradient);
        
        this.createSceneDecorations();
        
        const ground = this.add.graphics();
        ground.fillStyle(config.groundColor, 1);
        ground.fillRect(0, GameConfig.height - 80, GameConfig.width, 80);
        
        ground.lineStyle(4, config.groundLineColor, 1);
        for (let i = 0; i < GameConfig.width; i += 40) {
            ground.beginPath();
            ground.moveTo(i, GameConfig.height - 80);
            ground.lineTo(i + 20, GameConfig.height - 60);
            ground.lineTo(i + 40, GameConfig.height - 80);
            ground.strokePath();
        }
        
        this.backgroundLayers.push(ground);
    }
    
    createSceneDecorations() {
        const config = SceneConfigs[this.currentScene];
        
        if (this.currentScene === 'sky') {
            for (let i = 0; i < 5; i++) {
                const x = Math.random() * GameConfig.width;
                const y = Math.random() * (GameConfig.height - 300) + 50;
                
                const cloud = this.add.graphics();
                cloud.fillStyle(0xFFFFFF, 0.6);
                cloud.fillCircle(x, y, 30);
                cloud.fillCircle(x + 35, y - 10, 35);
                cloud.fillCircle(x + 70, y, 30);
                cloud.fillCircle(x + 35, y + 10, 25);
                
                this.backgroundLayers.push(cloud);
            }
        } else if (this.currentScene === 'land') {
            for (let i = 0; i < 8; i++) {
                const x = i * 150;
                const height = 60 + Math.random() * 40;
                
                const hill = this.add.graphics();
                hill.fillStyle(0x228B22, 0.5);
                
                const points = [];
                points.push(new Phaser.Geom.Point(x, GameConfig.height - 80));
                points.push(new Phaser.Geom.Point(x + 75, GameConfig.height - 80 - height));
                points.push(new Phaser.Geom.Point(x + 150, GameConfig.height - 80));
                
                hill.fillPoints(points, true);
                
                this.backgroundLayers.push(hill);
            }
        } else if (this.currentScene === 'ocean') {
            for (let i = 0; i < 10; i++) {
                const x = i * 120;
                const y = GameConfig.height - 120 - Math.random() * 100;
                
                const wave = this.add.graphics();
                wave.fillStyle(0xE0F7FA, 0.4);
                
                wave.beginPath();
                wave.moveTo(x, y + 20);
                wave.quadraticCurveTo(x + 30, y, x + 60, y + 20);
                wave.quadraticCurveTo(x + 90, y + 40, x + 120, y + 20);
                wave.lineTo(x + 120, y + 30);
                wave.quadraticCurveTo(x + 90, y + 50, x + 60, y + 30);
                wave.quadraticCurveTo(x + 30, y + 10, x, y + 30);
                wave.closePath();
                wave.fillPath();
                
                this.backgroundLayers.push(wave);
            }
        }
    }
    
    redrawBackground() {
        this.backgroundLayers.forEach(layer => {
            if (layer && layer.destroy) layer.destroy();
        });
        this.backgroundLayers = [];
        
        this.createBackground();
    }
    
    lerpColor(color1, color2, progress) {
        const r1 = parseInt(color1.slice(1, 3), 16);
        const g1 = parseInt(color1.slice(3, 5), 16);
        const b1 = parseInt(color1.slice(5, 7), 16);
        
        const r2 = parseInt(color2.slice(1, 3), 16);
        const g2 = parseInt(color2.slice(3, 5), 16);
        const b2 = parseInt(color2.slice(5, 7), 16);
        
        const r = Math.round(r1 + (r2 - r1) * progress);
        const g = Math.round(g1 + (g2 - g1) * progress);
        const b = Math.round(b1 + (b2 - b1) * progress);
        
        return (r << 16) | (g << 8) | b;
    }
    
    createBirdGraphics() {
        const config = SceneConfigs[this.currentScene];
        const x = this.birdPhysics.x;
        const y = this.birdPhysics.y;
        
        this.birdContainer.removeAll(true);
        
        const wingOffset = this.wingState === 'up' ? -8 : 
                          this.wingState === 'down' ? 8 : 0;
        
        const wing = this.createWingSprite(config.birdWingColor);
        wing.x = x - 12;
        wing.y = y + wingOffset;
        this.birdContainer.add(wing);
        
        const body = this.createBirdBodySprite(config.birdMainColor);
        body.x = x;
        body.y = y;
        this.birdContainer.add(body);
        
        const eyeWhite = this.add.circle(x + 8, y - 5, 6, 0xFFFFFF);
        this.birdContainer.add(eyeWhite);
        
        const eyeBlack = this.add.circle(x + 10, y - 5, 3, 0x000000);
        this.birdContainer.add(eyeBlack);
        
        const beak = this.createBeakSprite(config.birdBeakColor);
        beak.x = x + 18;
        beak.y = y;
        this.birdContainer.add(beak);
    }
    
    updateBirdGraphics() {
        const config = SceneConfigs[this.currentScene];
        const x = this.birdPhysics.x;
        const y = this.birdPhysics.y;
        
        this.birdContainer.removeAll(true);
        
        const wingOffset = this.wingState === 'up' ? -8 : 
                          this.wingState === 'down' ? 8 : 0;
        
        const wing = this.createWingSprite(config.birdWingColor);
        wing.x = x - 12;
        wing.y = y + wingOffset;
        this.birdContainer.add(wing);
        
        const body = this.createBirdBodySprite(config.birdMainColor);
        body.x = x;
        body.y = y;
        this.birdContainer.add(body);
        
        const eyeWhite = this.add.circle(x + 8, y - 5, 6, 0xFFFFFF);
        this.birdContainer.add(eyeWhite);
        
        const eyeBlack = this.add.circle(x + 10, y - 5, 3, 0x000000);
        this.birdContainer.add(eyeBlack);
        
        const beak = this.createBeakSprite(config.birdBeakColor);
        beak.x = x + 18;
        beak.y = y;
        this.birdContainer.add(beak);
    }
    
    createWingSprite(color) {
        const graphics = this.add.graphics();
        graphics.fillStyle(color, 1);
        graphics.fillEllipse(0, 0, 12, 8);
        
        const textureKey = 'wing_' + color + '_' + Date.now();
        graphics.generateTexture(textureKey, 24, 16);
        graphics.destroy();
        
        const sprite = this.add.sprite(0, 0, textureKey);
        return sprite;
    }
    
    createBirdBodySprite(color) {
        const graphics = this.add.graphics();
        graphics.fillStyle(color, 1);
        graphics.fillEllipse(0, 0, 40, 36);
        
        const textureKey = 'birdBody_' + color + '_' + Date.now();
        graphics.generateTexture(textureKey, 40, 36);
        graphics.destroy();
        
        const sprite = this.add.sprite(0, 0, textureKey);
        return sprite;
    }
    
    createBeakSprite(color) {
        const graphics = this.add.graphics();
        graphics.fillStyle(color, 1);
        graphics.fillTriangle(0, 0, 12, 2, 0, 6);
        
        const textureKey = 'beak_' + color + '_' + Date.now();
        graphics.generateTexture(textureKey, 12, 6);
        graphics.destroy();
        
        const sprite = this.add.sprite(0, 0, textureKey);
        return sprite;
    }
    
    jump() {
        if (!this.isPlaying) {
            this.startGame();
            this.birdPhysics.body.setVelocityY(-400);
            this.jumpCount++;
            this.updateJumpUI();
            return;
        }
        
        if (this.birdPhysics && this.birdPhysics.body) {
            this.birdPhysics.body.setVelocityY(-400);
            this.jumpCount++;
            this.updateJumpUI();
            
            if (this.jumpCount >= this.maxJumpsPerScene) {
                this.switchScene();
            }
        }
    }
    
    updateJumpUI() {
        if (window.PageController) {
            window.PageController.updateJumpCounter(this.jumpCount, this.maxJumpsPerScene);
        }
    }
    
    switchScene() {
        this.jumpCount = 0;
        this.updateJumpUI();
        
        const currentIndex = this.scenes.indexOf(this.currentScene);
        let nextIndex;
        
        do {
            nextIndex = Math.floor(Math.random() * this.scenes.length);
        } while (nextIndex === currentIndex);
        
        const nextScene = this.scenes[nextIndex];
        
        const self = this;
        if (window.PageController) {
            window.PageController.startSceneTransition(function() {
                self.applySceneConfig(nextScene);
            });
        } else {
            this.applySceneConfig(nextScene);
        }
    }
    
    applySceneConfig(sceneName) {
        this.currentScene = sceneName;
        
        this.redrawBackground();
        
        this.obstacles.getChildren().forEach(function(obstacle) {
            if (obstacle && obstacle.destroy) {
                obstacle.destroy();
            }
        });
        
        if (window.PageController) {
            const config = SceneConfigs[sceneName];
            window.PageController.updateSceneInfo(config.name);
        }
    }
    
    startGame() {
        this.isPlaying = true;
        
        if (window.PageController) {
            window.PageController.hideStartScreen();
        }
        
        this.startObstacleTimer();
        this.startWingAnimation();
    }
    
    startWingAnimation() {
        this.wingState = 'middle';
        
        this.wingAnimationTimer = this.time.addEvent({
            delay: 150,
            callback: function() {
                if (this.wingState === 'middle') {
                    this.wingState = 'up';
                } else if (this.wingState === 'up') {
                    this.wingState = 'down';
                } else {
                    this.wingState = 'up';
                }
            },
            callbackScope: this,
            loop: true
        });
    }
    
    startObstacleTimer() {
        this.obstacleTimer = this.time.addEvent({
            delay: 1800,
            callback: this.createObstacle,
            callbackScope: this,
            loop: true
        });
    }
    
    createObstacle() {
        if (!this.isPlaying) return;
        
        const config = SceneConfigs[this.currentScene];
        
        const gap = 180;
        const minHeight = 100;
        const maxHeight = GameConfig.height - gap - minHeight - 100;
        const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
        
        if (config.obstacleType === 'pipe') {
            this.createPipePair(topHeight, gap, config);
        } else if (config.obstacleType === 'cloud') {
            this.createCloudPair(topHeight, gap, config);
        } else if (config.obstacleType === 'wave') {
            this.createWavePair(topHeight, gap, config);
        }
    }
    
    createPipePair(topHeight, gap, config) {
        const pipeWidth = 80;
        const pipeX = GameConfig.width + pipeWidth / 2;
        
        const topPipe = this.add.container(pipeX, topHeight / 2);
        
        const topPipeGraphics = this.add.graphics();
        topPipeGraphics.fillStyle(config.obstacleHighlight, 1);
        topPipeGraphics.fillRect(-pipeWidth/2 - 5, -topHeight/2, 10, topHeight);
        topPipeGraphics.fillRect(pipeWidth/2 - 5, -topHeight/2, 10, topHeight);
        topPipeGraphics.fillStyle(config.obstacleColor, 1);
        topPipeGraphics.fillRect(-pipeWidth/2 + 5, -topHeight/2, pipeWidth - 10, topHeight);
        topPipeGraphics.fillStyle(config.obstacleHighlight, 1);
        topPipeGraphics.fillRect(-pipeWidth/2 - 8, topHeight/2 - 40, pipeWidth + 16, 40);
        topPipeGraphics.fillStyle(config.obstacleColor, 1);
        topPipeGraphics.fillRect(-pipeWidth/2 - 5, topHeight/2 - 35, pipeWidth + 10, 30);
        
        topPipe.add(topPipeGraphics);
        
        const topPhysics = this.add.rectangle(pipeX, topHeight/2, pipeWidth, topHeight);
        this.physics.add.existing(topPhysics);
        topPhysics.body.setImmovable(true);
        topPhysics.body.allowGravity = false;
        topPhysics.body.setVelocityX(-180);
        topPhysics.visible = false;
        topPhysics._graphics = topPipe;
        
        this.obstacles.add(topPhysics);
        
        const bottomY = topHeight + gap;
        const bottomHeight = GameConfig.height - bottomY;
        
        const bottomPipe = this.add.container(pipeX, bottomY + bottomHeight/2);
        
        const bottomPipeGraphics = this.add.graphics();
        bottomPipeGraphics.fillStyle(config.obstacleHighlight, 1);
        bottomPipeGraphics.fillRect(-pipeWidth/2 - 5, -bottomHeight/2, 10, bottomHeight);
        bottomPipeGraphics.fillRect(pipeWidth/2 - 5, -bottomHeight/2, 10, bottomHeight);
        bottomPipeGraphics.fillStyle(config.obstacleColor, 1);
        bottomPipeGraphics.fillRect(-pipeWidth/2 + 5, -bottomHeight/2, pipeWidth - 10, bottomHeight);
        bottomPipeGraphics.fillStyle(config.obstacleHighlight, 1);
        bottomPipeGraphics.fillRect(-pipeWidth/2 - 8, -bottomHeight/2, pipeWidth + 16, 40);
        bottomPipeGraphics.fillStyle(config.obstacleColor, 1);
        bottomPipeGraphics.fillRect(-pipeWidth/2 - 5, -bottomHeight/2 + 5, pipeWidth + 10, 30);
        
        bottomPipe.add(bottomPipeGraphics);
        
        const bottomPhysics = this.add.rectangle(pipeX, bottomY + bottomHeight/2, pipeWidth, bottomHeight);
        this.physics.add.existing(bottomPhysics);
        bottomPhysics.body.setImmovable(true);
        bottomPhysics.body.allowGravity = false;
        bottomPhysics.body.setVelocityX(-180);
        bottomPhysics.visible = false;
        bottomPhysics._graphics = bottomPipe;
        
        this.obstacles.add(bottomPhysics);
    }
    
    createCloudPair(topHeight, gap, config) {
        const cloudX = GameConfig.width + 60;
        
        const topCloud = this.add.container(cloudX, topHeight / 2);
        
        const topCloudGraphics = this.add.graphics();
        topCloudGraphics.fillStyle(config.obstacleColor, 0.9);
        
        for (let i = 0; i < topHeight / 50; i++) {
            const cy = -topHeight/2 + 25 + i * 50;
            const offsetX = (i % 2 === 0) ? 0 : 20;
            topCloudGraphics.fillCircle(-40 + offsetX, cy, 30);
            topCloudGraphics.fillCircle(offsetX, cy - 10, 35);
            topCloudGraphics.fillCircle(40 + offsetX, cy, 30);
            topCloudGraphics.fillCircle(offsetX, cy + 10, 25);
        }
        
        topCloud.add(topCloudGraphics);
        
        const topPhysics = this.add.rectangle(cloudX, topHeight/2, 100, topHeight);
        this.physics.add.existing(topPhysics);
        topPhysics.body.setImmovable(true);
        topPhysics.body.allowGravity = false;
        topPhysics.body.setVelocityX(-180);
        topPhysics.visible = false;
        topPhysics._graphics = topCloud;
        
        this.obstacles.add(topPhysics);
        
        const bottomY = topHeight + gap;
        const bottomHeight = GameConfig.height - bottomY;
        
        const bottomCloud = this.add.container(cloudX, bottomY + bottomHeight/2);
        
        const bottomCloudGraphics = this.add.graphics();
        bottomCloudGraphics.fillStyle(config.obstacleColor, 0.9);
        
        for (let i = 0; i < bottomHeight / 50; i++) {
            const cy = -bottomHeight/2 + 25 + i * 50;
            const offsetX = (i % 2 === 0) ? 20 : 0;
            bottomCloudGraphics.fillCircle(-40 + offsetX, cy, 30);
            bottomCloudGraphics.fillCircle(offsetX, cy - 10, 35);
            bottomCloudGraphics.fillCircle(40 + offsetX, cy, 30);
            bottomCloudGraphics.fillCircle(offsetX, cy + 10, 25);
        }
        
        bottomCloud.add(bottomCloudGraphics);
        
        const bottomPhysics = this.add.rectangle(cloudX, bottomY + bottomHeight/2, 100, bottomHeight);
        this.physics.add.existing(bottomPhysics);
        bottomPhysics.body.setImmovable(true);
        bottomPhysics.body.allowGravity = false;
        bottomPhysics.body.setVelocityX(-180);
        bottomPhysics.visible = false;
        bottomPhysics._graphics = bottomCloud;
        
        this.obstacles.add(bottomPhysics);
    }
    
    createWavePair(topHeight, gap, config) {
        const waveX = GameConfig.width + 60;
        
        const topWave = this.add.container(waveX, topHeight / 2);
        
        const topWaveGraphics = this.add.graphics();
        
        for (let localY = -topHeight/2; localY < topHeight/2; localY += 60) {
            topWaveGraphics.fillStyle(config.obstacleColor, 0.85);
            topWaveGraphics.beginPath();
            topWaveGraphics.moveTo(-60, localY + 10);
            topWaveGraphics.quadraticCurveTo(-30, localY - 10, 0, localY + 10);
            topWaveGraphics.quadraticCurveTo(30, localY + 30, 60, localY + 10);
            topWaveGraphics.lineTo(60, localY + 50);
            topWaveGraphics.quadraticCurveTo(30, localY + 70, 0, localY + 50);
            topWaveGraphics.quadraticCurveTo(-30, localY + 30, -60, localY + 50);
            topWaveGraphics.closePath();
            topWaveGraphics.fillPath();
            
            topWaveGraphics.fillStyle(config.obstacleHighlight, 0.6);
            topWaveGraphics.beginPath();
            topWaveGraphics.moveTo(-60, localY + 10);
            topWaveGraphics.quadraticCurveTo(-30, localY - 10, 0, localY + 10);
            topWaveGraphics.quadraticCurveTo(30, localY + 30, 60, localY + 10);
            topWaveGraphics.lineTo(60, localY + 20);
            topWaveGraphics.quadraticCurveTo(30, localY + 40, 0, localY + 20);
            topWaveGraphics.quadraticCurveTo(-30, localY, -60, localY + 20);
            topWaveGraphics.closePath();
            topWaveGraphics.fillPath();
        }
        
        topWave.add(topWaveGraphics);
        
        const topPhysics = this.add.rectangle(waveX, topHeight/2, 100, topHeight);
        this.physics.add.existing(topPhysics);
        topPhysics.body.setImmovable(true);
        topPhysics.body.allowGravity = false;
        topPhysics.body.setVelocityX(-180);
        topPhysics.visible = false;
        topPhysics._graphics = topWave;
        
        this.obstacles.add(topPhysics);
        
        const bottomY = topHeight + gap;
        const bottomHeight = GameConfig.height - bottomY;
        
        const bottomWave = this.add.container(waveX, bottomY + bottomHeight/2);
        
        const bottomWaveGraphics = this.add.graphics();
        
        for (let localY = -bottomHeight/2; localY < bottomHeight/2; localY += 60) {
            bottomWaveGraphics.fillStyle(config.obstacleColor, 0.85);
            bottomWaveGraphics.beginPath();
            bottomWaveGraphics.moveTo(-60, localY + 10);
            bottomWaveGraphics.quadraticCurveTo(-30, localY - 10, 0, localY + 10);
            bottomWaveGraphics.quadraticCurveTo(30, localY + 30, 60, localY + 10);
            bottomWaveGraphics.lineTo(60, localY + 50);
            bottomWaveGraphics.quadraticCurveTo(30, localY + 70, 0, localY + 50);
            bottomWaveGraphics.quadraticCurveTo(-30, localY + 30, -60, localY + 50);
            bottomWaveGraphics.closePath();
            bottomWaveGraphics.fillPath();
            
            bottomWaveGraphics.fillStyle(config.obstacleHighlight, 0.6);
            bottomWaveGraphics.beginPath();
            bottomWaveGraphics.moveTo(-60, localY + 10);
            bottomWaveGraphics.quadraticCurveTo(-30, localY - 10, 0, localY + 10);
            bottomWaveGraphics.quadraticCurveTo(30, localY + 30, 60, localY + 10);
            bottomWaveGraphics.lineTo(60, localY + 20);
            bottomWaveGraphics.quadraticCurveTo(30, localY + 40, 0, localY + 20);
            bottomWaveGraphics.quadraticCurveTo(-30, localY, -60, localY + 20);
            bottomWaveGraphics.closePath();
            bottomWaveGraphics.fillPath();
        }
        
        bottomWave.add(bottomWaveGraphics);
        
        const bottomPhysics = this.add.rectangle(waveX, bottomY + bottomHeight/2, 100, bottomHeight);
        this.physics.add.existing(bottomPhysics);
        bottomPhysics.body.setImmovable(true);
        bottomPhysics.body.allowGravity = false;
        bottomPhysics.body.setVelocityX(-180);
        bottomPhysics.visible = false;
        bottomPhysics._graphics = bottomWave;
        
        this.obstacles.add(bottomPhysics);
    }
    
    checkCollision() {
        this.isPlaying = false;
        
        if (this.obstacleTimer) {
            this.obstacleTimer.remove();
        }
        
        if (this.wingAnimationTimer) {
            this.wingAnimationTimer.remove();
        }
        
        if (window.PageController) {
            window.PageController.showGameOver(this.score);
        }
    }
    
    updateScore() {
        this.score++;
        if (window.PageController) {
            window.PageController.updateScore(this.score);
        }
    }
}

const game = new Phaser.Game({
    ...GameConfig,
    scene: [GameScene]
});

window.gameInstance = {
    restartGame: function() {
        game.scene.start('GameScene');
    }
};
