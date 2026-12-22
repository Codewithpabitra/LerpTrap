import Phaser from "phaser";

interface SceneData {
    nickname?: string;
}

interface EnergyDrink {
    x: number;
    y: number;
    sprite: Phaser.GameObjects.Image;
    available: boolean;
    respawnAt: number;
    emergency?: boolean;
}

export default class GameScene extends Phaser.Scene {
    private player!: Phaser.Physics.Arcade.Sprite;
    private playerNameText!: Phaser.GameObjects.Text;

    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
    private interactKey!: Phaser.Input.Keyboard.Key;

    private nickname = "PLAYER";

    // Persistent player and game session information
    private playerId = "";
    private sessionId = "";
    private startedAt = 0;
    private scoreSubmitted = false;

    private shipScore = 0;
    private flexScore = 0;
    private energy = 100;

    private scoreText!: Phaser.GameObjects.Text;
    private energyText!: Phaser.GameObjects.Text;
    private energyBarFill!: Phaser.GameObjects.Rectangle;
    private interactionText!: Phaser.GameObjects.Text;

    private stations: Phaser.GameObjects.Zone[] = [];
    private energyDrinks: EnergyDrink[] = [];

    private nearbyStation: Phaser.GameObjects.Zone | null = null;
    private nearbyDrink: EnergyDrink | null = null;

    private timeLeft = 90;
    private timerEvent!: Phaser.Time.TimerEvent;
    private gameOver = false;

    private lastDirection = "down";
    private emergencyDrinkCreated = false;

    private readonly DRINK_RESPAWN_MS = 10000;
    private readonly DISTRACTION_COOLDOWN_MS = 7000;
    private readonly ENERGY_DRAIN_RATE = 8;
    private readonly DRINK_RESTORE = 45;

    constructor() {
        super("GameScene");
    }

    init(data: SceneData) {
        this.nickname = data?.nickname || "PLAYER";

        // Reuse the same player ID across game sessions.
        let storedPlayerId = localStorage.getItem("lerptrap_player_id");

        if (!storedPlayerId) {
            storedPlayerId = crypto.randomUUID();
            localStorage.setItem("lerptrap_player_id", storedPlayerId);
        }

        this.playerId = storedPlayerId;

        // Every game attempt gets a new session ID.
        this.sessionId = crypto.randomUUID();
        this.startedAt = Date.now();
        this.scoreSubmitted = false;

        this.shipScore = 0;
        this.flexScore = 0;
        this.energy = 100;
        this.timeLeft = 90;
        this.gameOver = false;
        this.emergencyDrinkCreated = false;

        this.stations = [];
        this.energyDrinks = [];
        this.nearbyStation = null;
        this.nearbyDrink = null;
    }

    preload() {
        this.load.image("office", "/assets/environment/office-bg.png");

        this.load.spritesheet(
            "player",
            "/assets/characters/player.png",
            {
                frameWidth: 256,
                frameHeight: 256,
            }
        );

        this.load.image(
            "energy-drink",
            "/assets/objects/energy-drink.png"
        );
    }

    create() {
        const { width, height } = this.scale;

        this.add.image(0, 0, "office")
            .setOrigin(0)
            .setDisplaySize(width, height)
            .setDepth(0);

        this.createStations();
        this.createPlayerAnimations();

        this.player = this.physics.add.sprite(
            width / 2,
            height / 2,
            "player",
            0
        );

        this.player
            .setOrigin(0.5)
            .setDisplaySize(110, 110)
            .setDepth(10);

        const body = this.player.body as Phaser.Physics.Arcade.Body;

        body.setSize(110, 180);
        body.setOffset(73, 50);
        body.setCollideWorldBounds(true);

        this.physics.world.setBounds(
            20,
            20,
            width - 40,
            height - 40
        );

        this.playerNameText = this.add.text(
            this.player.x,
            this.player.y - 65,
            this.nickname,
            {
                color: "#ffffff",
                fontSize: "13px",
                fontStyle: "bold",
                backgroundColor: "#090b10",
                padding: { x: 7, y: 4 },
            }
        )
            .setOrigin(0.5)
            .setDepth(15);

        this.cursors = this.input.keyboard!.createCursorKeys();

        this.wasd = this.input.keyboard!.addKeys(
            "W,A,S,D"
        ) as Record<string, Phaser.Input.Keyboard.Key>;

        this.interactKey = this.input.keyboard!.addKey("E");

        this.createHUD();

        this.createEnergyDrink(80, 520);
        this.createEnergyDrink(870, 300);

        this.timerEvent = this.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => {
                if (this.gameOver) return;

                this.timeLeft--;

                this.emitStats();

                if (this.timeLeft <= 0) {
                    this.endGame("DEADLINE MISSED");
                }
            },
        });

        this.input.on("pointerdown", () => {
            this.game.canvas.focus();
        });

        this.emitStats();
    }

    private getFinalVerdict() {
        const difference = this.shipScore - this.flexScore;

        if (difference >= 15) {
            return {
                title: "BUILD MACHINE",
                message:
                    "You actually built something. The judges are looking for you.",
            };
        }

        if (difference <= -15) {
            return {
                title: "TAB SWITCHING CHAMPION",
                message:
                    "47 tabs open. One task completed. Incredible multitasking.",
            };
        }

        return {
            title: "COMMITMENT ISSUES",
            message:
                "You had the vision, the snacks, and the VS Code theme. The execution? Still loading.",
        };
    }

    private emitStats() {
        this.game.events.emit("lerptrap:stats", {
            timeLeft: this.timeLeft,
            shipScore: this.shipScore,
            flexScore: this.flexScore,
            energy: this.energy,
        });
    }

    // Save final game result to MongoDB.
    private async saveResult() {
        if (this.scoreSubmitted) return;

        this.scoreSubmitted = true;

        const totalScore = this.shipScore + this.flexScore;

        const focus = totalScore > 0
            ? Math.round((this.shipScore / totalScore) * 100)
            : 0;

        const result = {
            playerId: this.playerId,
            sessionId: this.sessionId,
            nickname: this.nickname,
            shipScore: this.shipScore,
            flexScore: this.flexScore,
            focus,
            timeLeft: this.timeLeft,
            duration: Math.round(
                (Date.now() - this.startedAt) / 1000
            ),
            status: this.shipScore >= 60
                ? "SHIPPED"
                : "DEADLINE_MISSED",
        };

        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
        try {
            const response = await fetch(
                `${API_URL}/api/scores`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(result),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Score submission failed"
                );
            }

            console.log("SCORE SAVED:", data);
        } catch (error) {
            console.error("SCORE SAVE FAILED:", error);
        }
    }

    private createStations() {
        const definitions = [
            { x: 180, y: 150, name: "DSA", points: 20, type: "ship" },
            { x: 780, y: 150, name: "PROJECT", points: 25, type: "ship" },
            { x: 180, y: 300, name: "GITHUB", points: 20, type: "ship" },
            { x: 780, y: 450, name: "BUG FIX", points: 15, type: "ship" },
            { x: 480, y: 520, name: "DOCS", points: 10, type: "ship" },
            { x: 480, y: 450, name: "SOCIAL MEDIA", points: 15, type: "flex" },
            { x: 850, y: 520, name: "SCROLL FEED", points: 15, type: "flex" },
        ];

        definitions.forEach((item) => {
            const station = this.add.zone(
                item.x,
                item.y,
                90,
                70
            )
                .setData("name", item.name)
                .setData("points", item.points)
                .setData("type", item.type)
                .setData("completed", false)
                .setData("availableAt", 0);

            this.stations.push(station);

            this.add.text(
                item.x,
                item.y - 42,
                `[ ${item.name} ]`,
                {
                    color: item.type === "ship" ? "#ffffff" : "#ff9999",
                    fontSize: "11px",
                    fontStyle: "bold",
                    backgroundColor: "#171717",
                    padding: { x: 5, y: 4 },
                }
            )
                .setOrigin(0.5)
                .setDepth(5);
        });
    }

    private createEnergyDrink(
        x: number,
        y: number,
        emergency = false
    ) {
        const sprite = this.add.image(
            x,
            y,
            "energy-drink"
        )
            .setDisplaySize(36, 42)
            .setDepth(12);

        const drink: EnergyDrink = {
            x,
            y,
            sprite,
            available: true,
            respawnAt: 0,
            emergency,
        };

        this.energyDrinks.push(drink);

        return drink;
    }

    private spawnEmergencyDrink() {
        if (this.emergencyDrinkCreated) return;

        this.emergencyDrinkCreated = true;

        this.createEnergyDrink(
            this.player.x,
            this.player.y,
            true
        );

        this.interactionText
            .setText("EXHAUSTED! PRESS E TO DRINK")
            .setVisible(true);
    }

    private createPlayerAnimations() {
        const animations = [
            { key: "walk-down", frames: [1, 2, 3] },
            { key: "walk-left", frames: [5, 6, 7] },
            { key: "walk-right", frames: [9, 10, 11] },
            { key: "walk-up", frames: [13, 14, 15] },
        ];

        animations.forEach((animation) => {
            this.anims.create({
                key: animation.key,
                frames: this.anims.generateFrameNumbers("player", {
                    frames: animation.frames,
                }),
                frameRate: 8,
                repeat: -1,
            });
        });
    }

    private createHUD() {
        this.add.rectangle(
            190, 55, 350, 85, 0x090b10, 0.88
        ).setDepth(19);

        this.scoreText = this.add.text(
            30, 25, "SHIP 0  |  FLEX 0",
            {
                color: "#ffffff",
                fontSize: "16px",
                fontStyle: "bold",
            }
        ).setDepth(20);

        this.energyText = this.add.text(
            30, 60, "ENERGY 100%",
            {
                color: "#ffffff",
                fontSize: "13px",
                fontStyle: "bold",
            }
        ).setDepth(20);

        this.add.rectangle(
            160, 105, 200, 10, 0x444444
        )
            .setOrigin(0, 0.5)
            .setDepth(20);

        this.energyBarFill = this.add.rectangle(
            160, 105, 200, 10, 0x8ee8ff
        )
            .setOrigin(0, 0.5)
            .setDepth(21);

        this.interactionText = this.add.text(
            480, 555, "",
            {
                color: "#ffffff",
                fontSize: "15px",
                fontStyle: "bold",
                fontFamily: "monospace",
                backgroundColor: "#090b10",
                padding: { x: 12, y: 8 },
                align: "center",
            }
        )
            .setOrigin(0.5)
            .setDepth(20)
            .setVisible(false);
    }

    update(_time: number, delta: number) {
        if (this.gameOver) return;

        const seconds = delta / 1000;
        const body = this.player.body as Phaser.Physics.Arcade.Body;

        let x = 0;
        let y = 0;

        if (this.cursors.left.isDown || this.wasd.A.isDown) x = -1;
        if (this.cursors.right.isDown || this.wasd.D.isDown) x = 1;
        if (this.cursors.up.isDown || this.wasd.W.isDown) y = -1;
        if (this.cursors.down.isDown || this.wasd.S.isDown) y = 1;

        const requestedMovement = x !== 0 || y !== 0;

        if (this.energy > 0 && requestedMovement) {
            this.energy = Math.max(
                0,
                this.energy - this.ENERGY_DRAIN_RATE * seconds
            );
        }

        if (this.energy <= 0) {
            x = 0;
            y = 0;
            body.setVelocity(0, 0);

            if (!this.emergencyDrinkCreated) {
                this.spawnEmergencyDrink();
            }
        }

        const moving = x !== 0 || y !== 0;

        const velocity = new Phaser.Math.Vector2(x, y)
            .normalize()
            .scale(220);

        body.setVelocity(velocity.x, velocity.y);

        this.playerNameText.setPosition(
            this.player.x,
            this.player.y - 65
        );

        this.updateEnergyHUD();
        this.updateCharacterAnimation(moving, x, y);

        this.updateDrinkRespawns();
        this.findNearbyObjects();

        if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
            if (this.nearbyDrink) {
                this.collectEnergyDrink(this.nearbyDrink);
            } else if (this.energy > 0 && this.nearbyStation) {
                this.interactWithStation(this.nearbyStation);
            }
        }
    }

    private updateCharacterAnimation(
        moving: boolean,
        x: number,
        y: number
    ) {
        if (moving) {
            let direction = this.lastDirection;

            if (x < 0) direction = "left";
            else if (x > 0) direction = "right";
            else if (y < 0) direction = "up";
            else if (y > 0) direction = "down";

            this.lastDirection = direction;
            this.player.anims.play(`walk-${direction}`, true);
        } else {
            this.player.anims.stop();

            const idleFrames: Record<string, number> = {
                down: 0,
                left: 4,
                right: 8,
                up: 12,
            };

            this.player.setFrame(idleFrames[this.lastDirection]);
        }
    }

    private updateDrinkRespawns() {
        const now = this.time.now;

        for (const drink of this.energyDrinks) {
            if (!drink.available && now >= drink.respawnAt) {
                if (drink.emergency) {
                    drink.x = this.player.x;
                    drink.y = this.player.y;

                    drink.sprite.setPosition(
                        drink.x,
                        drink.y
                    );
                }

                drink.available = true;
                drink.sprite.setVisible(true);
            }
        }
    }

    private findNearbyObjects() {
        this.nearbyStation = null;
        this.nearbyDrink = null;

        let nearestDistance = 85;

        for (const station of this.stations) {
            const isDistraction = station.getData("type") === "flex";

            if (!isDistraction && station.getData("completed")) continue;

            if (
                isDistraction &&
                this.time.now < station.getData("availableAt")
            ) {
                continue;
            }

            const distance = Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                station.x,
                station.y
            );

            if (distance < nearestDistance) {
                nearestDistance = distance;
                this.nearbyStation = station;
            }
        }

        let drinkDistance = 75;

        for (const drink of this.energyDrinks) {
            if (!drink.available) continue;

            const distance = Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                drink.x,
                drink.y
            );

            if (distance < drinkDistance) {
                drinkDistance = distance;
                this.nearbyDrink = drink;
            }
        }

        if (this.nearbyDrink) {
            this.interactionText
                .setText("PRESS E  |  DRINK ENERGY  +45")
                .setVisible(true);
        } else if (this.energy <= 0) {
            this.interactionText
                .setText("EXHAUSTED  |  WAIT FOR ENERGY")
                .setVisible(true);
        } else if (this.nearbyStation) {
            const name = this.nearbyStation.getData("name");
            const points = this.nearbyStation.getData("points");
            const type = this.nearbyStation.getData("type");

            this.interactionText
                .setText(
                    `PRESS E  |  ${name}  |  ${type.toUpperCase()} +${points}`
                )
                .setVisible(true);
        } else {
            this.interactionText.setVisible(false);
        }
    }

    private collectEnergyDrink(drink: EnergyDrink) {
        if (!drink.available || this.energy >= 100) return;

        drink.available = false;
        drink.respawnAt = this.time.now + this.DRINK_RESPAWN_MS;
        drink.sprite.setVisible(false);

        this.energy = Math.min(
            100,
            this.energy + this.DRINK_RESTORE
        );

        this.updateEnergyHUD();
        this.emitStats();

        this.interactionText
            .setText("ENERGY RESTORED!")
            .setVisible(true);
    }

    private interactWithStation(station: Phaser.GameObjects.Zone) {
        const points = station.getData("points");
        const type = station.getData("type");
        const name = station.getData("name");

        if (type === "ship") {
            station.setData("completed", true);
            this.shipScore += points;
        } else {
            station.setData(
                "availableAt",
                this.time.now + this.DISTRACTION_COOLDOWN_MS
            );

            this.flexScore += points;
            this.energy = Math.max(0, this.energy - 15);
            this.timeLeft = Math.max(0, this.timeLeft - 5);

            if (this.timeLeft <= 0) {
                this.timerTextUpdate();
                this.emitStats();
                this.endGame("DEADLINE MISSED");
                return;
            }

            if (this.energy <= 0) {
                this.spawnEmergencyDrink();
            }
        }

        this.scoreText.setText(
            `SHIP ${this.shipScore}  |  FLEX ${this.flexScore}`
        );

        this.updateEnergyHUD();
        this.emitStats();

        this.interactionText
            .setText(
                type === "ship"
                    ? `${name} SHIPPED`
                    : `${name} DISTRACTION!`
            )
            .setVisible(true);

        if (this.shipScore >= 60) {
            this.endGame("PROJECT SHIPPED!");
        }
    }

    private timerTextUpdate() {
        this.emitStats();
    }

    private updateEnergyHUD() {
        this.energyText.setText(
            `ENERGY ${Math.round(this.energy)}%`
        );

        this.energyBarFill.setSize(
            200 * (this.energy / 100),
            10
        );

        this.energyBarFill.setFillStyle(
            this.energy <= 25 ? 0xef4444 : 0x8ee8ff
        );
    }

    private endGame(_message: string) {
        if (this.gameOver) return;

        this.gameOver = true;
        this.timerEvent.remove();
        this.physics.pause();

        // Save the final score exactly once.
        void this.saveResult();

        this.interactionText.setVisible(false);
        this.emitStats();

        const totalScore = this.shipScore + this.flexScore;

        const focus = totalScore > 0
            ? Math.round((this.shipScore / totalScore) * 100)
            : 0;

        const shipped = this.shipScore >= 60;
        const verdict = this.getFinalVerdict();

        // Dark pixel-style results panel.
        this.add.rectangle(
            480, 300, 640, 390, 0x080808, 0.98
        )
            .setStrokeStyle(4, 0xeeeeee)
            .setDepth(30);

        this.add.rectangle(
            480, 132, 640, 54, 0x202020
        ).setDepth(31);

        this.add.text(
            480, 132,
            "HACKATHON ARENA",
            {
                color: shipped ? "#a5e6ad" : "#ff8585",
                fontSize: "25px",
                fontStyle: "bold",
                fontFamily: "monospace",
                align: "center",
            }
        )
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(
            480, 185,
            `PLAYER: ${this.nickname}`,
            {
                color: "#aaaaaa",
                fontSize: "13px",
                fontFamily: "monospace",
            }
        )
            .setOrigin(0.5)
            .setDepth(32);

        this.add.rectangle(
            335, 260, 230, 100, 0x191919
        )
            .setStrokeStyle(2, 0x777777)
            .setDepth(31);

        this.add.rectangle(
            625, 260, 230, 100, 0x191919
        )
            .setStrokeStyle(2, 0x777777)
            .setDepth(31);

        this.add.text(335, 235, "SHIP SCORE", {
            color: "#aaaaaa",
            fontSize: "13px",
            fontFamily: "monospace",
        })
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(335, 280, `${this.shipScore}`, {
            color: "#ffffff",
            fontSize: "36px",
            fontStyle: "bold",
            fontFamily: "monospace",
        })
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(625, 235, "FLEX SCORE", {
            color: "#aaaaaa",
            fontSize: "13px",
            fontFamily: "monospace",
        })
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(625, 280, `${this.flexScore}`, {
            color: "#ffffff",
            fontSize: "36px",
            fontStyle: "bold",
            fontFamily: "monospace",
        })
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(
            480, 350,
            `FOCUS: ${focus}%     TIME LEFT: ${this.timeLeft}s`,
            {
                color: "#dddddd",
                fontSize: "14px",
                fontFamily: "monospace",
                align: "center",
            }
        )
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(
            480, 375,
            verdict.title,
            {
                color: shipped ? "#a5e6ad" : "#ffb38a",
                fontSize: "18px",
                fontStyle: "bold",
                fontFamily: "monospace",
                align: "center",
            }
        )
            .setOrigin(0.5)
            .setDepth(32);

        this.add.text(
            480, 405,
            verdict.message,
            {
                color: "#aaaaaa",
                fontSize: "11px",
                fontFamily: "monospace",
                align: "center",
                wordWrap: { width: 560 },
            }
        )
            .setOrigin(0.5)
            .setDepth(32);

        const restartButton = this.add.text(
            355, 440, "[ RESTART ]",
            {
                color: "#111111",
                backgroundColor: "#eeeeee",
                fontSize: "16px",
                fontStyle: "bold",
                fontFamily: "monospace",
                padding: { x: 16, y: 12 },
            }
        )
            .setOrigin(0.5)
            .setDepth(32)
            .setInteractive({ useHandCursor: true });

        restartButton.on("pointerdown", () => {
            this.scene.restart({ nickname: this.nickname });
        });

        const homeButton = this.add.text(
            605, 440, "[ HOME ]",
            {
                color: "#eeeeee",
                backgroundColor: "#333333",
                fontSize: "16px",
                fontStyle: "bold",
                fontFamily: "monospace",
                padding: { x: 16, y: 12 },
            }
        )
            .setOrigin(0.5)
            .setDepth(32)
            .setInteractive({ useHandCursor: true });

        homeButton.on("pointerdown", () => {
            this.game.events.emit("lerptrap:home");
        });
    }
}