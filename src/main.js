import Phaser from 'phaser'
import GameScene from './scenes/GameScene.js'

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#2c3e50',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 }, // Top-down game
            debug: false
        }
    },
    input: {
        gamepad: true
    },
    scene: [GameScene]
}

const game = new Phaser.Game(config)

export default game