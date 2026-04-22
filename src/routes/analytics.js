import express from "express";
import auth from "../middleware/auth.js";
import { getUserGroupAnalytics, getPersonalAnalytics, getGroupCategoryAnalytics, getPersonalCategoryAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/personal", auth, getPersonalAnalytics);
router.get("/groups", auth, getUserGroupAnalytics);

router.get("/group/:groupId/categories", auth, getGroupCategoryAnalytics);
router.get("/personal/categories", auth, getPersonalCategoryAnalytics); 

export default router;
