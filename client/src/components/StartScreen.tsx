
import { useState } from "react";

interface StartScreenProps {
    onStart: (nickname: string) => void;
    onLeaderboard: () => void;
}

export default function StartScreen({
    onStart,
    onLeaderboard,
}: StartScreenProps) {
    const [nickname, setNickname] = useState("");

    const handleStart = () => {
        const trimmed = nickname.trim();

        if (!trimmed) return;

        localStorage.setItem("lerptrap_nickname", trimmed);
        onStart(trimmed);
    };

    return (
        <main className="min-h-screen bg-[#111111] text-[#eeeeee] flex items-center justify-center px-4 py-8 font-mono">

            <div className="w-full max-w-97.5">
                <section className="border-2 border-[#555555] bg-[#191919] p-6 sm:p-7 shadow-[6px_6px_0_#050505]">

                    {/* Title */}
                    <div className="text-center mb-8">

                        <div className="inline-block border border-[#555555] px-3 py-1 text-[9px] tracking-[0.25em] text-[#999999] mb-3">
                            LARPATHON 2026
                        </div>

                        <p className="text-[9px] tracking-[0.3em] text-[#777777] mb-5">
                            HACKATHON ARENA
                        </p>

                        <h1 className="text-[42px] leading-none font-black tracking-[-0.09em] uppercase">
                            LERP<span className="text-[#8d8d8d]">TRAP</span>
                        </h1>

                        <div className="w-12 h-[3px] bg-[#eeeeee] mx-auto mt-5 mb-4" />

                        <p className="text-[11px] text-[#aaaaaa]">
                            TOO MANY TABS.
                            <br />
                            ONE DEADLINE.
                        </p>
                    </div>

                    {/* Description */}
                    <div className="border-y border-[#3b3b3b] py-4 mb-6">
                        <p className="text-[10px] text-[#999999] leading-[1.9]">
                            Your tasks are waiting.
                            Distractions are everywhere.
                            <br />
                            Can you ship before time runs out?
                        </p>
                    </div>

                    {/* Player input */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleStart();
                        }}
                    >
                        <label className="block text-[10px] text-[#bbbbbb] mb-2 tracking-widest">
                            PLAYER NAME
                        </label>

                        <input
                            autoFocus
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            placeholder="YOUR_NICKNAME"
                            maxLength={15}
                            className="w-full h-11 px-3 bg-[#101010] border-2 border-[#484848] focus:border-[#eeeeee] outline-none text-xs text-white placeholder:text-[#555555] rounded-none"
                        />

                        <div className="flex justify-between mt-2 mb-5 text-[9px] text-[#666666]">
                            <span>MAX 15 CHARACTERS</span>
                            <span>{nickname.length}/15</span>
                        </div>

                        <button
                            type="submit"
                            disabled={!nickname.trim()}
                            className="
                                w-full h-12
                                bg-[#dedede] text-[#111111]
                                border-b-[5px] border-r-[5px]
                                border-[#777777]
                                font-black text-[11px] tracking-[0.16em]
                                hover:bg-white
                                cursor-pointer
                                active:border-b-0 active:border-r-0
                                active:translate-x-[3px] active:translate-y-[3px]
                                disabled:opacity-30 disabled:cursor-not-allowed
                                transition-none
                            "
                        >
                            [ START GAME ]
                        </button>
                    </form>

                    {/* Leaderboard */}
                    <button
                        type="button"
                        onClick={onLeaderboard}
                        className="w-full mt-4 h-10 border border-[#555555] text-[#aaaaaa] text-[10px] tracking-[0.16em] hover:bg-[#252525] hover:text-white transition-colors"
                    >
                        [ VIEW LEADERBOARD ]
                    </button>

                    {/* Controls */}
                    <div className="mt-7 pt-4 border-t border-[#333333] flex justify-between text-[9px] text-[#777777]">
                        <span>WASD / ARROWS</span>
                        <span>E : INTERACT</span>
                    </div>
                </section>

                <footer className="mt-6 flex justify-between text-[9px] tracking-wider text-[#555555]">
                    <span>LERPTRAP.EXE</span>
                    <span>BUILD 001</span>
                </footer>

            </div>
        </main>
    );
}