export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' })
        this.connectedPads = []
    }

    create() {
        // Background gradient effect
        this.cameras.main.setBackgroundColor('#0d1117')

        // Title
        const title = this.add.text(640, 150, 'LABYRINTH\nDEATHMATCH', {
            fontSize: '64px',
            fontFamily: 'Courier New, monospace',
            color: '#ff4444',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5)

        // Subtitle
        this.add.text(640, 280, '2D Battle Royale • Local Multiplayer', {
            fontSize: '24px',
            fontFamily: 'Courier New, monospace',
            color: '#888888',
            align: 'center'
        }).setOrigin(0.5)

        // Player status
        this.playerStatusText = this.add.text(640, 400, '', {
            fontSize: '20px',
            fontFamily: 'Courier New, monospace',
            color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5)

        // Instructions
        this.add.text(640, 550, 'Connect gamepads and press START to begin\n\n' +
            'Minimum 1 player • Maximum 4 players\n' +
            'Last player standing wins!', {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: '#aaaaaa',
            align: 'center'
        }).setOrigin(0.5)

        // Game rules box
        const rulesBox = this.add.rectangle(640, 360, 600, 120, 0x1a1a1a, 0.8)
        rulesBox.setStrokeStyle(2, 0x333333)

        this.add.text(640, 360, '🔥 RULES 🔥\n' +
            '• 100 HP, infinite pistol ammo\n' +
            '• Dash ability (2s cooldown)\n' +
            '• Circle shrinks after 1 minute\n' +
            '• Power-ups spawn every 20 seconds', {
            fontSize: '14px',
            fontFamily: 'Courier New, monospace',
            color: '#dddddd',
            align: 'center'
        }).setOrigin(0.5)

        // Initialize gamepad detection
        this.updatePlayerCount()

        // Update every frame
        this.time.addEvent({
            delay: 100,
            callback: this.updatePlayerCount,
            callbackScope: this,
            loop: true
        })
    }

    updatePlayerCount() {
        const gamepads = this.input.gamepad.gamepads
        let connectedCount = 0
        let statusText = 'PLAYERS READY:\n\n'

        // Check keyboard player (always available)
        statusText += '🎮 Player 1: WASD + Mouse (Ready)\n'
        connectedCount = 1

        // Check gamepads
        for (let i = 0; i < Math.min(3, gamepads.length); i++) {
            if (gamepads[i]) {
                connectedCount++
                statusText += `🎮 Player ${connectedCount}: Gamepad ${i + 1} (Ready)\n`
            }
        }

        // Add empty slots
        for (let i = connectedCount; i < 4; i++) {
            statusText += `⚪ Player ${i + 1}: Not connected\n`
        }

        if (connectedCount >= 1) {
            statusText += '\n💀 Press ENTER or START to begin the carnage! 💀'

            // Check for start input
            if (this.input.keyboard.addKey('ENTER').isDown ||
                this.checkGamepadStart()) {
                this.startGame(connectedCount)
            }
        }

        this.playerStatusText.setText(statusText)
    }

    checkGamepadStart() {
        const gamepads = this.input.gamepad.gamepads
        for (let gamepad of gamepads) {
            if (gamepad && gamepad.buttons[9].pressed) { // START button
                return true
            }
        }
        return false
    }

    startGame(playerCount) {
        // Initialize game state
        window.gameState.players = []

        // Create player data
        for (let i = 0; i < playerCount; i++) {
            window.gameState.players.push({
                id: i,
                isKeyboard: i === 0,
                gamepadIndex: i === 0 ? null : i - 1,
                isAlive: true,
                hp: 100,
                weapon: 'pistol',
                powerUp: null,
                color: this.getPlayerColor(i)
            })
        }

        // Transition to game
        this.cameras.main.fade(500, 0, 0, 0)
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('GameScene')
            this.scene.launch('UIScene')
        })
    }

    getPlayerColor(index) {
        const colors = [0x3498db, 0xe74c3c, 0x2ecc71, 0xf39c12] // Blue, Red, Green, Orange
        return colors[index] || 0xffffff
    }
}