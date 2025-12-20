import express from "express";
import protect from "../middleware/auth.middleware.js";
import { createGroup, getUserGroups, getGroupById, addMember, deleteGroup, removeMember } from "../controller/group.controller.js";
const router = express.Router();

router.post("/", protect, createGroup);
router.get("/", protect, getUserGroups);
router.get("/:id", protect, getGroupById);
router.post("/:id/members", protect, addMember);
router.delete("/:groupId", protect, deleteGroup);
router.delete("/:groupId/members/:userId", protect, removeMember);

export default router;
