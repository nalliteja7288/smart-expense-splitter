import express from "express";
import { body } from "express-validator";
import { Register, Login } from "../controller/auth.controller.js";
import validateMiddleware from "../middleware/validate.middleware.js";

const router = express.Router();

router.post(
  "/register",
  [body("email").isEmail(), body("password").isLength({ min: 8 })],
  validateMiddleware,
  Register
);

router.post("/login", Login);

export default router;
