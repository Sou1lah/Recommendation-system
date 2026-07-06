import "dotenv/config";
import mongoose from "mongoose";
import recommendationController from "./src/controllers/recommendation.controller.js";

// Mock req, res
const req = {
  user: { id: "60d5ec4b5b7b9c1d8c8e8888", _id: "60d5ec4b5b7b9c1d8c8e8888" }
};

const res = {
  status: function(code) {
    console.log("STATUS CODE:", code);
    return this;
  },
  json: function(data) {
    console.log("JSON RESPONSE:", data);
    process.exit(0);
  }
};

mongoose.connect(process.env.MONGODB_URL).then(async () => {
  console.log("DB connected, calling controller...");
  try {
    await recommendationController.getRecommendations(req, res);
  } catch (err) {
    console.error("CRITICAL ERROR:", err);
    process.exit(1);
  }
}).catch(err => {
  console.error("Connection error:", err);
});
