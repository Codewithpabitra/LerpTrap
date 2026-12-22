
import { useCallback, useState } from "react";
import GameCanvas from "./components/GameCanvas";
import StartScreen from "./components/StartScreen";
import Leaderboard from "./components/Leaderboard";

type Screen = "home" | "game" | "leaderboard";

function App() {
    const [nickname, setNickname] = useState("");
    const [screen, setScreen] = useState<Screen>("home");

    const handleStart = useCallback((name: string) => {
        const cleanName = name.trim();

        if (!cleanName) return;

        localStorage.setItem("lerptrap_nickname", cleanName);
        setNickname(cleanName);
        setScreen("game");
    }, []);

    const handleHome = useCallback(() => {
        setNickname("");
        setScreen("home");
    }, []);

    if (screen === "leaderboard") {
        return (
            <Leaderboard
                onBack={() => setScreen("home")}
            />
        );
    }

    if (screen === "game" && nickname) {
        return (
            <main className="min-h-screen w-screen overflow-auto bg-[#090B10] flex items-center justify-center p-4">
                <GameCanvas
                    nickname={nickname}
                    onHome={handleHome}
                />
            </main>
        );
    }

    return (
        <StartScreen
            onStart={handleStart}
            onLeaderboard={() => setScreen("leaderboard")}
        />
    );
}

export default App;
