const PageController = {
    elements: {},
    
    init: function() {
        this.cacheElements();
        this.bindEvents();
    },
    
    cacheElements: function() {
        this.elements = {
            gameContainer: document.getElementById('game-container'),
            startScreen: document.getElementById('start-screen'),
            gameOver: document.getElementById('game-over'),
            restartBtn: document.getElementById('restart-btn'),
            score: document.getElementById('score'),
            sceneInfo: document.getElementById('scene-info'),
            jumpCounter: document.getElementById('jump-counter'),
            finalScore: document.getElementById('final-score')
        };
    },
    
    bindEvents: function() {
        this.elements.restartBtn.addEventListener('click', function() {
            if (window.gameInstance) {
                window.gameInstance.restartGame();
            }
        });
    },
    
    updateScore: function(score) {
        this.elements.score.textContent = '分数: ' + score;
    },
    
    updateSceneInfo: function(sceneName) {
        this.elements.sceneInfo.textContent = '场景: ' + sceneName;
    },
    
    updateJumpCounter: function(jumps, maxJumps) {
        this.elements.jumpCounter.textContent = '跳跃: ' + jumps + '/' + maxJumps;
    },
    
    showStartScreen: function() {
        this.elements.startScreen.classList.remove('hidden');
        this.elements.gameOver.classList.add('hidden');
    },
    
    hideStartScreen: function() {
        this.elements.startScreen.classList.add('hidden');
        this.elements.gameOver.classList.add('hidden');
    },
    
    showGameOver: function(score) {
        this.elements.finalScore.textContent = '最终分数: ' + score;
        this.elements.gameOver.classList.remove('hidden');
    },
    
    startSceneTransition: function(callback) {
        const transition = document.createElement('div');
        transition.className = 'scene-transition';
        this.elements.gameContainer.appendChild(transition);
        
        setTimeout(function() {
            transition.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        }, 10);
        
        setTimeout(function() {
            if (callback) callback();
            setTimeout(function() {
                transition.style.backgroundColor = 'rgba(0, 0, 0, 0)';
                setTimeout(function() {
                    transition.remove();
                }, 500);
            }, 100);
        }, 500);
    }
};

document.addEventListener('DOMContentLoaded', function() {
    PageController.init();
});