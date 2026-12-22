
import { useEffect, useState } from "react";
import Phaser from "phaser";
import gameConfig from "../game/config";
import GameScene from "../game/scenes/GameScene";

interface GameCanvasProps {
    nickname: string;
    onHome: () => void;
}

interface GameStats {
    timeLeft: number;
    shipScore: number;
    flexScore: number;
    energy: number;
}

const GameCanvas = ({ nickname, onHome }: GameCanvasProps) => {
    const [stats, setStats] = useState<GameStats>({
        timeLeft: 90,
        shipScore: 0,
        flexScore: 0,
        energy: 100,
    });

    const status =
        stats.shipScore > stats.flexScore
            ? "SHIPPING"
            : stats.flexScore > 0
                ? "LERPING"
                : "READY";

    useEffect(() => {
        const game = new Phaser.Game({
            ...gameConfig,
            scene: [],
        });

        const handleStats = (nextStats: GameStats) => {
            setStats(nextStats);
        };

        game.events.on("lerptrap:home", onHome);
        game.events.on("lerptrap:stats", handleStats);

        game.events.once(Phaser.Core.Events.READY, () => {
            game.scene.add("GameScene", GameScene, true, {
                nickname,
            });
        });

        return () => {
            game.events.off("lerptrap:home", onHome);
            game.events.off("lerptrap:stats", handleStats);
            game.destroy(true);
        };
    }, [nickname, onHome]);

    return (
        <div className="w-full flex items-center justify-center gap-4 font-mono">

            {/* LEFT HUD */}
            <aside className="w-[150px] shrink-0 flex flex-col gap-3">
                <div className="border border-[#444] bg-[#141414] p-3">
                    <p className="text-[10px] text-[#888]">TIME LEFT</p>
                    <p className="text-2xl text-white font-bold tabular-nums">
                        00:{String(stats.timeLeft).padStart(2, "0")}
                    </p>
                </div>

                <div className="border border-[#444] bg-[#141414] p-3">
                    <p className="text-[10px] text-[#888]">SHIP SCORE</p>
                    <p className="text-2xl text-white font-bold">
                        {stats.shipScore}
                    </p>
                </div>

                <div className="border border-[#444] bg-[#141414] p-3">
                    <p className="text-[10px] text-[#888]">FLEX SCORE</p>
                    <p className="text-2xl text-white font-bold">
                        {stats.flexScore}
                    </p>
                </div>
            </aside>

            {/* CENTER CANVAS */}
            <div className="w-[960px] max-w-full shrink min-w-0">
                <div
                    id="game-container"
                    className="w-full overflow-hidden border border-[#343434] bg-[#090B10]"
                />
                <p className="text-center text-[10px] text-[#777] mt-2">
                    WASD / ARROWS: MOVE • E: INTERACT
                </p>
            </div>

            {/* RIGHT HUD */}
            <aside className="w-[150px] shrink-0 flex flex-col gap-3">
                <div className="border border-[#444] bg-[#141414] p-3">
                    <p className="text-[10px] text-[#888]">STATUS</p>
                    <p className={`text-sm font-bold mt-2 ${
                        status === "SHIPPING"
                            ? "text-[#9be7a5]"
                            : status === "LERPING"
                                ? "text-[#ff8585]"
                                : "text-white"
                    }`}>
                        {status}
                    </p>
                </div>

                <div className="border border-[#444] bg-[#141414] p-3">
                    <p className="text-[10px] text-[#888] mb-2">ENERGY</p>
                    <p className="text-xl text-white font-bold">
                        {Math.round(stats.energy)}%
                    </p>
                    <div className="h-2 bg-[#333] mt-2">
                        <div
                            className={`h-full ${
                                stats.energy <= 25
                                    ? "bg-[#e66b6b]"
                                    : "bg-[#dedede]"
                            }`}
                            style={{ width: `${stats.energy}%` }}
                        />
                    </div>
                </div>

                <div className="border border-[#444] bg-[#141414] p-3">
                    <p className="text-[10px] text-[#888]">OBJECTIVE</p>
                    <p className="text-xs text-white mt-2 leading-5">
                        SHIP 60 POINTS TO WIN.
                    </p>
                </div>
            </aside>
        </div>
    );
};

export default GameCanvas;
