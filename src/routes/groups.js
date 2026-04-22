import express from "express";
import auth from "../middleware/auth.js";
import isGroupCreator from "../middleware/isGroupCreator.js";

import {
  createGroup,
  getGroup,
  getUserGroups,
  updateGroup,
  deleteGroup
} from "../controllers/groupsController.js";

const router = express.Router();

// GET | POST | PUT
router.get("/", auth, getUserGroups);
router.post("/", auth, createGroup);
router.put("/:id", auth, isGroupCreator, updateGroup);

// GROUP DETAILS
router.get("/:id", auth, getGroup);

// DELETE GROUP
router.delete("/:id", auth, isGroupCreator, deleteGroup);

export default router;
