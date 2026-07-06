import "dotenv/config";
import mongoose from "mongoose";
import userModel from "./src/models/user.model.js";
import jsonwebtoken from "jsonwebtoken";

mongoose.connect(process.env.MONGODB_URL).then(async () => {
  const user = await userModel.findOne();
  if (!user) {
    console.error("No users found in DB!");
    process.exit(1);
  }
  const token = jsonwebtoken.sign(
    { data: user.id },
    process.env.TOKEN_SECRET,
    { expiresIn: "24h" }
  );
  console.log("TOKEN:", token);
  process.exit(0);
}).catch(err => {
  console.error("Mongoose connection error:", err);
  process.exit(1);
});
