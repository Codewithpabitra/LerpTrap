
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db";
import scoreRoutes from "./routes/scoreRoutes";

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_req, res) => {
    res.json({
        success: true,
        message: "LerpTrap server is running"
    });
});

app.use("/api/scores", scoreRoutes);

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`LerpTrap server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();