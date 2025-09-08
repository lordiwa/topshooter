export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' })
    }

    init(data) {
        this.winnerId = data.winnerId
    }

    create() {
        // Semi-transparent overlay
        this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.8)

        // Victory/defeat message
        let titleText = 'DRAW!'
        let titleColor = '#888888'

        if (this.winnerId >= 0) {
            const winner = window.gameState.players[this.winnerId]
            titleText = `PLAYER ${this.winnerId + 1} WINS!`
            titleColor = `#${winner.color.toString(16).padStart(6, '0')}`
        }

        const title = this.add.text(640, 200, titleText, {
            fontSize: '72px',
            fontFamily: 'Courier New, monospace',
            color: titleColor,
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5)

        // Victory crown for winner
        if (this.winnerId >= 0) {
            this.add.text(640, 150, '👑', {
                fontSize: '64px'
            }).setOrigin(0.5)
        }

        // Match statistics
        this.createMatchStats()

        // Controls hint
        const controlsText = this.add.text(640, 600,
            'Press ENTER or START for new round\n' +
            'Press ESC or BACK to return to menu', {
                fontSize: '20px',
                fontFamily: 'Courier New, monospace',
                color: '#ffffff',
                align: 'center'
            }).setOrigin(0.5)

        // Animate title
        title.setScale(0)
        this.tweens.add({
            targets: title,
            scaleX: 1,
            scaleY: 1,
            duration: 500,
            ease: 'Back.easeOut'
        })

        // Setup input handling
        this.setupInputHandling()
    }

    createMatchStats() {
        const statsContainer = this.add.container(640, 400)

        // Stats background
        const statsBg = this.add.rectangle(0, 0, 600, 200, 0x1a1a1a, 0.9)
        statsBg.setStrokeStyle(2, 0x444444)
        statsContainer.add(statsBg)

        // Title
        const statsTitle = this.add.text(0, -80, '📊 MATCH STATISTICS', {
            fontSize: '24px',
            fontFamily: 'Courier New, monospace',
            color: '#ffffff'
        }).setOrigin(0.5)
        statsContainer.add(statsTitle)

        // Player stats
        let yOffset = -40
        window.gameState.players.forEach((player, index) => {
            const playerColor = `#${player.color.toString(16).padStart(6, '0')}`

            // Player line
            const playerStats = this.add.text(0, yOffset,
                `P${index + 1}: ${player.isAlive ? 'SURVIVED' : 'ELIMINATED'}`, {
                    fontSize: '18px',
                    fontFamily: 'Courier New, monospace',
                    color: player.isAlive ? '#00ff00' : '#ff4444'
                }).setOrigin(0.5)

            statsContainer.add(playerStats)
            yOffset += 25
        })

        // Round info
        const roundInfo = this.add.text(0, yOffset + 10,
            `Round ${window.gameState.currentRound}`, {
                fontSize: '16px',
                fontFamily: 'Courier New, monospace',
                color: '#888888'
            }).setOrigin(0.5)
        statsContainer.add(roundInfo)
    }

    setupInputHandling() {
        // Keyboard input
        this.enterKey = this.input.keyboard.addKey('ENTER')
        this.escKey = this.input.keyboard.addKey('ESC')

        // Gamepad input
        this.input.gamepad.on('down', (pad, button) => {
            if (button.index === 9) { // START button
                this.startNewRound()
            } else if (button.index === 8) { // SELECT/BACK button
                this.returnToMenu()
            }
        })

        this.enterKey.on('down', () => this.startNewRound())
        this.escKey.on('down', () => this.returnToMenu())
    }

    startNewRound() {
        // Increment round counter
        window.gameState.currentRound++

        // Reset player states
        window.gameState.players.forEach(player => {
            player.isAlive = true
        })

        // Transition to new game
        this.cameras.main.fade(500, 0, 0, 0)
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.stop('UIScene')
            this.scene.stop('GameScene')
            this.scene.start('GameScene')
            this.scene.launch('UIScene')
            this.scene.stop()
        })
    }

    returnToMenu() {
        // Reset game state
        window.gameState.currentRound = 1
        window.gameState.players = []

        // Transition to menu
        this.cameras.main.fade(500, 0, 0, 0)
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.stop('UIScene')
            this.scene.stop('GameScene')
            this.scene.start('MenuScene')
            this.scene.stop()
        })
    }

    update() {
        // Handle input polling for more responsive controls
        if (this.enterKey.isDown) {
            this.startNewRound()
        }

        if (this.escKey.isDown) {
            this.returnToMenu()
        }
    }
}