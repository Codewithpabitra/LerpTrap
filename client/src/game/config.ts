import Phaser from "phaser";
import GameScene from "./scenes/GameScene";

const gameConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 960,
    height: 600,
    parent: "game-container",

    backgroundColor: "#090B10",

    pixelArt: true,
    antialias: false,
    roundPixels: true,

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },

    physics: {
        default: "arcade",
        arcade: {
            debug: false,
        },
    },

    scene: [GameScene],
};

export default gameConfig;