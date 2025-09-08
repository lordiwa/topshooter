export default class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' })
    }

    create() {
        // UI Background
        this.cameras.main.setBackgroundColor('rgba(0,0,0,0)')

        // Player HUD elements
        this.createPlayerHUDs()

        // Game timer
        this.timerText = this.add.text(640, 30, '', {
            fontSize: '24px',
            fontFamily: 'Courier New, monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0)

        // Circle timer
        this.circleText = this.add.text(640, 60, '', {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: '#ff4444',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0)

        // Players alive counter
        this.playersAliveText = this.add.text(40, 30, '', {
            fontSize: '20px',
            fontFamily: 'Courier New, monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setScrollFactor(0)

        // Power-up notifications
        this.powerUpContainer = this.add.container(1240, 100).setScrollFactor(0)
        this.powerUpNotifications = []

        // Kill feed
        this.killFeedContainer = this.add.container(1040, 150).setScrollFactor(0)
        this.killFeed = []
    }

    createPlayerHUDs() {
        this.playerHUDs = []

        window.gameState.players.forEach((playerData, index) => {
            const x = 40 + (index * 300)
            const y = 680

            // Background panel
            const panel = this.add.rectangle(x, y, 280, 60, 0x000000, 0.7)
                .setOrigin(0, 1)
                .setScrollFactor(0)

            // Player color indicator
            const colorBox = this.add.rectangle(x + 10, y - 30, 20, 20, playerData.color)
                .setScrollFactor(0)

            // Player name
            const nameText = this.add.text(x + 40, y - 45, `P${index + 1}`, {
                fontSize: '16px',
                fontFamily: 'Courier New, monospace',
                color: '#ffffff'
            }).setScrollFactor(0)

            // HP bar background
            const hpBarBg = this.add.rectangle(x + 40, y - 20, 200, 12, 0x444444)
                .setOrigin(0, 0.5)
                .setScrollFactor(0)

            // HP bar
            const hpBar = this.add.rectangle(x + 40, y - 20, 200, 12, 0x00ff00)
                .setOrigin(0, 0.5)
                .setScrollFactor(0)

            // HP text
            const hpText = this.add.text(x + 250, y - 20, '100', {
                fontSize: '12px',
                fontFamily: 'Courier New, monospace',
                color: '#ffffff'
            }).setOrigin(1, 0.5).setScrollFactor(0)

            // Weapon/power-up text
            const weaponText = this.add.text(x + 40, y - 5, 'Pistol', {
                fontSize: '12px',
                fontFamily: 'Courier New, monospace',
                color: '#aaaaaa'
            }).setScrollFactor(0)

            this.playerHUDs.push({
                panel, colorBox, nameText, hpBarBg, hpBar, hpText, weaponText,
                playerId: index
            })
        })
    }

    update() {
        this.updateTimer()
        this.updatePlayerHUDs()
        this.updatePlayersAlive()
        this.updateCircleStatus()
    }

    updateTimer() {
        const gameScene = this.scene.get('GameScene')
        if (!gameScene) return

        const timeLeft = Math.max(0, 240000 - gameScene.gameTimer) // 4 minutes
        const minutes = Math.floor(timeLeft / 60000)
        const seconds = Math.floor((timeLeft % 60000) / 1000)

        this.timerText.setText(`⏰ ${minutes}:${seconds.toString().padStart(2, '0')}`)

        // Change color when time is running low
        if (timeLeft < 30000) {
            this.timerText.setColor('#ff4444')
        } else if (timeLeft < 60000) {
            this.timerText.setColor('#ffaa00')
        }
    }

    updateCircleStatus() {
        const gameScene = this.scene.get('GameScene')
        if (!gameScene) return

        if (!gameScene.safeZone.isActive) {
            const timeToShrink = Math.max(0, 60000 - gameScene.gameTimer)
            if (timeToShrink > 0) {
                const seconds = Math.floor(timeToShrink / 1000)
                this.circleText.setText(`🔴 Circle shrinks in ${seconds}s`)
            } else {
                this.circleText.setText(`🔴 Circle is shrinking!`)
            }
        } else {
            this.circleText.setText(`🔴 Stay in the safe zone!`)
        }
    }

    updatePlayerHUDs() {
        const gameScene = this.scene.get('GameScene')
        if (!gameScene || !gameScene.players) return

        this.playerHUDs.forEach(hud => {
            const player = gameScene.players[hud.playerId]
            const playerData = window.gameState.players[hud.playerId]

            if (!player || !player.active || !playerData.isAlive) {
                // Player is dead - gray out HUD
                hud.panel.setAlpha(0.3)
                hud.hpBar.setVisible(false)
                hud.hpText.setText('DEAD').setColor('#ff4444')
                hud.weaponText.setText('')
                return
            }

            // Update HP bar
            const hpPercent = Math.max(0, player.hp / 100)
            hud.hpBar.scaleX = hpPercent
            hud.hpText.setText(Math.ceil(player.hp).toString())

            // HP bar color based on health
            if (hpPercent > 0.6) {
                hud.hpBar.setFillStyle(0x00ff00) // Green
            } else if (hpPercent > 0.3) {
                hud.hpBar.setFillStyle(0xffaa00) // Orange
            } else {
                hud.hpBar.setFillStyle(0xff0000) // Red
            }

            // Update weapon/power-up display
            let weaponDisplay = player.weapon || 'Pistol'
            if (player.ammo !== undefined) {
                weaponDisplay += ` (${player.ammo})`
            }
            if (player.speedBoost > 0) {
                weaponDisplay += ' +SPEED'
            }
            if (player.shield) {
                weaponDisplay += ' +SHIELD'
            }

            hud.weaponText.setText(weaponDisplay)
        })
    }

    updatePlayersAlive() {
        const aliveCount = window.gameState.players.filter(p => p.isAlive).length
        this.playersAliveText.setText(`👥 Players Alive: ${aliveCount}/${window.gameState.players.length}`)
    }

    showPowerUpNotification(playerId, powerUpType) {
        const player = window.gameState.players[playerId]
        if (!player) return

        const notification = this.add.container(0, this.powerUpNotifications.length * 30)

        const bg = this.add.rectangle(0, 0, 200, 25, 0x000000, 0.8)
        const text = this.add.text(0, 0, `P${playerId + 1} got ${powerUpType.toUpperCase()}!`, {
            fontSize: '14px',
            fontFamily: 'Courier New, monospace',
            color: player.color
        }).setOrigin(0.5)

        notification.add([bg, text])
        this.powerUpContainer.add(notification)
        this.powerUpNotifications.push(notification)

        // Fade out after 3 seconds
        this.tweens.add({
            targets: notification,
            alpha: 0,
            duration: 3000,
            delay: 2000,
            onComplete: () => {
                notification.destroy()
                this.powerUpNotifications = this.powerUpNotifications.filter(n => n !== notification)
            }
        })
    }

    showKillFeed(killerId, victimId) {
        const killer = window.gameState.players[killerId]
        const victim = window.gameState.players[victimId]

        if (!killer || !victim) return

        const killText = `P${killerId + 1} eliminated P${victimId + 1}`
        const feed = this.add.text(0, this.killFeed.length * 20, killText, {
            fontSize: '14px',
            fontFamily: 'Courier New, monospace',
            color: '#ff4444',
            stroke: '#000000',
            strokeThickness: 1
        })

        this.killFeedContainer.add(feed)
        this.killFeed.push(feed)

        // Remove after 5 seconds
        this.time.delayedCall(5000, () => {
            feed.destroy()
            this.killFeed = this.killFeed.filter(f => f !== feed)
        })

        // Keep only last 5 kills
        if (this.killFeed.length > 5) {
            const oldFeed = this.killFeed.shift()
            oldFeed.destroy()
        }
    }
}