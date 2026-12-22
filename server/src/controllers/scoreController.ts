
import { Request, Response } from "express";
import GameResult from "../models/GameResult";

export const submitScore = async (req: Request, res: Response) => {
    try {
        const {
            playerId,
            sessionId,
            nickname,
            shipScore,
            flexScore,
            focus,
            timeLeft,
            duration,
            status
        } = req.body;

        if (
            !playerId ||
            !sessionId ||
            !nickname ||
            !["SHIPPED", "DEADLINE_MISSED"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Missing or invalid player/game details"
            });
        }

        if (
            typeof shipScore !== "number" ||
            typeof flexScore !== "number" ||
            typeof focus !== "number" ||
            typeof timeLeft !== "number" ||
            typeof duration !== "number" ||
            shipScore < 0 ||
            flexScore < 0 ||
            focus < 0 || focus > 100 ||
            timeLeft < 0 || timeLeft > 90 ||
            duration < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid score values"
            });
        }

        const result = await GameResult.create({
            playerId: String(playerId),
            sessionId: String(sessionId),
            nickname: String(nickname).trim().slice(0, 15),
            shipScore,
            flexScore,
            focus,
            timeLeft,
            duration,
            status
        });

        return res.status(201).json({
            success: true,
            message: "Game result saved",
            result
        });
    } catch (error: any) {
        if (error?.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This game session was already submitted"
            });
        }

        console.error("Score submission error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not save game result"
        });
    }
};

export const getLeaderboard = async (_req: Request, res: Response) => {
    try {
        const leaderboard = await GameResult.aggregate([
            {
                $sort: {
                    shipScore: -1,
                    focus: -1,
                    createdAt: 1
                }
            },
            {
                $group: {
                    _id: "$playerId",
                    nickname: { $first: "$nickname" },
                    shipScore: { $first: "$shipScore" },
                    flexScore: { $first: "$flexScore" },
                    focus: { $first: "$focus" },
                    status: { $first: "$status" },
                    createdAt: { $first: "$createdAt" }
                }
            },
            { $sort: { shipScore: -1, focus: -1, createdAt: 1 } },
            { $limit: 50 },
            {
                $project: {
                    _id: 0,
                    playerId: "$_id",
                    nickname: 1,
                    shipScore: 1,
                    flexScore: 1,
                    focus: 1,
                    status: 1,
                    createdAt: 1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            leaderboard
        });
    } catch (error) {
        console.error("Leaderboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not fetch leaderboard"
        });
    }
};