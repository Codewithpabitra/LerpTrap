
import { Router } from "express";
import {
    submitScore,
    getLeaderboard
} from "../controllers/scoreController";

const router = Router();

router.post("/", submitScore);
router.get("/leaderboard", getLeaderboard);

export default router;
