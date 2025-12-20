import User from "../model/user.model.js";
import bcryptjs from "bcryptjs"
import generateToken from "../utils/generateToken.js";

export const Register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });

    if (user) {
      if (user.isRegistered) {
        return res.status(400).json({ message: "User already Exists" });
      } else {
        // Claim unregistered account
        const hashPassword = await bcryptjs.hash(password, 10);
        user.password = hashPassword;
        user.name = name || user.name;
        user.isRegistered = true;
        await user.save();

        return res.status(201).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          token: generateToken(user._id),
          message: "Account Claimed Successfully"
        });
      }
    }

    // Normal Registration
    const hashPassword = await bcryptjs.hash(password, 10)
    const newUser = await User.create({ name, email, password: hashPassword });
    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      token: generateToken(newUser._id),
      message: "User Registered Successfully"
    })
  } catch (error) {
    console.log("Error: ", error)
    res.status(400).json({ message: "Internal Server Issues" })
    next(error)
  }
}

export const Login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid credentials" });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
      message: "Login Successful"
    });
  } catch (error) {
    console.log("Error: ", error)
    res.status(400).json({ message: "Internal Server Issues" })
    next(error);
  }
};