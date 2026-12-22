import { useCallback, useState } from "react";
import GameCanvas from "./components/GameCanvas";
import StartScreen from "./components/StartScreen";

function App() {
    const [nickname, setNickname] = useState("");

    const handleHome = useCallback(() => {
        localStorage.removeItem("lerptrap_nickname");
        setNickname("");
    }, []);

    return nickname ? (
        <main className="min-h-screen w-screen overflow-auto bg-[#090B10] flex items-center justify-center p-4">
            <GameCanvas
                nickname={nickname}
                onHome={handleHome}
            />
        </main>
    ) : (
        <StartScreen onStart={setNickname} />
    );
}

export default App;