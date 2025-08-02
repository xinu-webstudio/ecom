import { Request, Response, Router } from "express";
import { OAuth2Client } from "google-auth-library";
import { User } from "../models/user.model";
import { formatResponse } from "../utilities/formatRes";
import { generateToken } from "../utilities/generateToken";
import constants from "../constants";

const router = Router();

router.post("/google", async (req: Request, res: Response) => {
  const { credential } = req.body;
  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload) {
      return formatResponse(res, 400, false, "Invalid code");
    }
    const user =await User.findOne({ email: payload.email });
    if (!user) {
      //create the new user
      const newUser = new User({
        name: payload.name,
        email: payload.email,
        gender: constants.GENDER.PREFER_NOT_TO_SAY,
        imageUrl: payload.picture,
        isVerified: true,
      });
      await newUser.save();
      const token = generateToken(res, newUser);
      return formatResponse(res, 200, true, "User Login successfully", {
        token,
        user:newUser,
      });
    } else {
      const token = generateToken(res, user as any);
      return formatResponse(res, 200, true, "User logged in successfully", {
        token,
        user:user.toObject(),
      });
    }
  } catch (error: any) {
    console.error(error);
    res.status(400).json({ error: "Invalid code" });
  }
});
export default router;
