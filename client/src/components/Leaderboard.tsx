
import { useCallback, useEffect, useState } from "react";

interface Player {
    playerId: string;
    nickname: string;
    shipScore: number;
    flexScore: number;
    focus: number;
    status: "SHIPPED" | "DEADLINE_MISSED";
    createdAt: string;
}

interface LeaderboardProps {
    onBack: () => void;
}

export default function Leaderboard({ onBack }: LeaderboardProps) {
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLeaderboard = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

            const response = await fetch(
                `${API_URL}/api/scores/leaderboard`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load leaderboard");
            }

            setPlayers(data.leaderboard);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchLeaderboard();
    }, [fetchLeaderboard]);

    return (
        <main className="min-h-screen bg-[#090B10] text-white px-5 py-10">
            <div className="max-w-4xl mx-auto">
                <button
                    onClick={onBack}
                    className="text-sm text-gray-400 hover:text-white mb-8"
                >
                    ← BACK
                </button>

                <div className="mb-8">
                    <p className="text-xs tracking-[0.3em] text-blue-400 mb-3">
                        LARPATHON 2026
                    </p>

                    <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
                        LEADERBOARD
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Less flex. More shipped.
                    </p>
                </div>

                <div className="border border-white/10 bg-[#10141D] rounded-xl overflow-hidden">
                    <div className="grid grid-cols-[50px_1fr_90px_80px] sm:grid-cols-[70px_1fr_120px_100px] gap-3 px-4 py-4 text-[10px] tracking-widest text-gray-500 border-b border-white/10">
                        <span>RANK</span>
                        <span>PLAYER</span>
                        <span className="text-right">SHIP</span>
                        <span className="text-right">FOCUS</span>
                    </div>

                    {loading ? (
                        <p className="text-center text-gray-400 py-12">
                            Loading leaderboard...
                        </p>
                    ) : error ? (
                        <div className="text-center py-12">
                            <p className="text-red-400 mb-4">{error}</p>
                            <button
                                onClick={() => void fetchLeaderboard()}
                                className="text-blue-400 hover:text-white text-sm"
                            >
                                TRY AGAIN
                            </button>
                        </div>
                    ) : players.length === 0 ? (
                        <p className="text-center text-gray-400 py-12">
                            No players yet. Be the first to ship!
                        </p>
                    ) : (
                        players.map((player, index) => (
                            <div
                                key={player.playerId}
                                className="grid grid-cols-[50px_1fr_90px_80px] sm:grid-cols-[70px_1fr_120px_100px] gap-3 items-center px-4 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                            >
                                <span className="font-bold text-gray-500">
                                    #{index + 1}
                                </span>

                                <div className="min-w-0">
                                    <p className="font-bold truncate">
                                        {player.nickname}
                                    </p>
                                    <p className={`text-[10px] mt-1 ${
                                        player.status === "SHIPPED"
                                            ? "text-blue-400"
                                            : "text-red-400"
                                    }`}>
                                        {player.status.replace("_", " ")}
                                    </p>
                                </div>

                                <span className="text-right font-bold text-blue-400 tabular-nums">
                                    {player.shipScore}
                                </span>

                                <span className="text-right text-gray-300 tabular-nums">
                                    {player.focus}%
                                </span>
                            </div>
                        ))
                    )}
                </div>

                <button
                    onClick={() => void fetchLeaderboard()}
                    disabled={loading}
                    className="mt-5 text-xs tracking-widest text-gray-500 hover:text-white disabled:opacity-40"
                >
                    ↻ REFRESH SCORES
                </button>
            </div>
        </main>
    );
}