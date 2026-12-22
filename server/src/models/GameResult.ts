
import mongoose, { Schema, Document } from "mongoose";

export type GameStatus = "SHIPPED" | "DEADLINE_MISSED";

export interface IGameResult extends Document {
    playerId: string;
    sessionId: string;
    nickname: string;
    shipScore: number;
    flexScore: number;
    focus: number;
    timeLeft: number;
    duration: number;
    status: GameStatus;
    createdAt: Date;
}

const gameResultSchema = new Schema<IGameResult>(
    {
        playerId: {
            type: String,
            required: true,
            index: true
        },
        sessionId: {
            type: String,
            required: true,
            unique: true
        },
        nickname: {
            type: String,
            required: true,
            trim: true,
            maxlength: 15
        },
        shipScore: {
            type: Number,
            required: true,
            min: 0
        },
        flexScore: {
            type: Number,
            required: true,
            min: 0
        },
        focus: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        timeLeft: {
            type: Number,
            required: true,
            min: 0,
            max: 90
        },
        duration: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            enum: ["SHIPPED", "DEADLINE_MISSED"],
            required: true
        }
    },
    {
        timestamps: { createdAt: true, updatedAt: false }
    }
);

gameResultSchema.index({
    shipScore: -1,
    focus: -1,
    createdAt: 1
});

const GameResult = mongoose.model<IGameResult>(
    "GameResult",
    gameResultSchema
);

export default GameResult;