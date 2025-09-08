export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' })
    }

    create() {
        // Simple arena setup
        this.physics.world.setBounds(0, 0, 800, 600)

        // Create groups
        this.playersGroup = this.physics.add.group()
        this.bulletsGroup = this.physics.add.group()
        this.wallsGroup = this.physics.add.staticGroup()

        // Create simple walls
        this.createWalls()

        // Create player
        this.createPlayer()

        // Setup collisions
        this.physics.add.collider(this.playersGroup, this.wallsGroup)
        this.physics.add.collider(this.bulletsGroup, this.wallsGroup, this.destroyBullet, null, this)

        // Setup camera
        this.cameras.main.setBounds(0, 0, 800, 600)
        this.cameras.main.setZoom(1)
    }

    createWalls() {
        // Border walls
        const walls = [
            { x: 400, y: 16, w: 800, h: 32 }, // Top
            { x: 400, y: 584, w: 800, h: 32 }, // Bottom
            { x: 16, y: 300, w: 32, h: 600 }, // Left
            { x: 784, y: 300, w: 32, h: 600 }, // Right
        ]

        walls.forEach(wall => {
            const wallSprite = this.add.rectangle(wall.x, wall.y, wall.w, wall.h, 0x444444)
            this.physics.add.existing(wallSprite, true)
            this.wallsGroup.add(wallSprite)
        })
    }

    createPlayer() {
        // Simple player - blue circle
        this.player = this.add.circle(400, 300, 15, 0x0066ff)
        this.physics.add.existing(this.player)
        this.player.body.setCollideWorldBounds(true)
        this.playersGroup.add(this.player)

        // Player properties
        this.player.hp = 100
        this.player.speed = 200
        this.player.lastShot = 0
        this.player.aimDirection = { x: 1, y: 0 } // Default aim right

        // Gamepad setup
        this.gamepad = null

        // Wait for gamepad connection
        this.input.gamepad.once('connected', (pad) => {
            this.gamepad = pad
            console.log('Gamepad connected!')
        })

        // Check if gamepad already connected
        if (this.input.gamepad.total > 0) {
            this.gamepad = this.input.gamepad.getPad(0)
        }

        // Gamepad connection message
        this.gamepadText = this.add.text(400, 100, 'Connect a gamepad and press any button', {
            fontSize: '20px',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5)

        this.controlsText = this.add.text(400, 500, 'Left Stick: Move & Aim | Right Trigger: Shoot', {
            fontSize: '16px',
            fill: '#aaaaaa',
            align: 'center'
        }).setOrigin(0.5)
    }

    shootBullet(targetX, targetY) {
        // Create bullet
        const bullet = this.add.circle(this.player.x, this.player.y, 4, 0xffff00)
        this.physics.add.existing(bullet)
        this.bulletsGroup.add(bullet)

        // Calculate direction
        const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, targetX, targetY)
        const speed = 300

        // Set bullet velocity
        bullet.body.setVelocity(
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
        )

        // Destroy bullet after 3 seconds
        this.time.delayedCall(3000, () => {
            if (bullet && bullet.active) {
                bullet.destroy()
            }
        })
    }

    destroyBullet(bullet, wall) {
        bullet.destroy()
    }

    update(time, delta) {
        if (!this.player || !this.player.active) return

        // Hide gamepad message once connected
        if (this.gamepad && this.gamepadText.visible) {
            this.gamepadText.setVisible(false)
        }

        // Gamepad controls
        if (this.gamepad) {
            this.handleGamepadInput(time, delta)
        } else {
            // Show message if no gamepad
            if (!this.gamepadText.visible) {
                this.gamepadText.setVisible(true)
            }
            // Stop player movement
            this.player.body.setVelocity(0, 0)
        }
    }

    handleGamepadInput(time, delta) {
        // Left stick - Both movement AND aiming
        const leftStick = this.gamepad.leftStick
        let velocityX = 0
        let velocityY = 0

        // Movement
        if (Math.abs(leftStick.x) > 0.1) {
            velocityX = leftStick.x * this.player.speed
            this.player.aimDirection.x = leftStick.x
        }
        if (Math.abs(leftStick.y) > 0.1) {
            velocityY = leftStick.y * this.player.speed
            this.player.aimDirection.y = leftStick.y
        }

        // Apply movement
        this.player.body.setVelocity(velocityX, velocityY)

        // Shooting with right trigger
        const rightTrigger = this.gamepad.R2

        if (rightTrigger > 0.5) {
            // Prevent rapid fire - limit to 4 shots per second
            if (time - this.player.lastShot > 250) {
                // Shoot in the direction we're aiming (last stick direction)
                const aimX = this.player.x + this.player.aimDirection.x * 100
                const aimY = this.player.y + this.player.aimDirection.y * 100
                this.shootBullet(aimX, aimY)
                this.player.lastShot = time
            }
        }
    }
}