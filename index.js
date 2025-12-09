import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import colour from "colour";
import readlineSync from "readline-sync";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

let chatHistory = [];

async function run() {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-lite"
  });

  while (true) {
    const userInput = readlineSync.question(colour.yellow("Shrilakshmi: "));

    if (userInput.toLowerCase() === "exit") {
      console.log(colour.green("Exiting chat. Goodbye!"));
      return;
    }

    chatHistory.push({
      role: "user",
      parts: [{ text: userInput }],
    });

    try {
      const result = await model.generateContent({
        contents: chatHistory,
      });

      const reply = result.response.text();
      console.log(colour.cyan("AI: " + reply));

      chatHistory.push({
        role: "model",
        parts: [{ text: reply }],
      });

    } catch (err) {
      console.log(colour.red("❌ ERROR: " + err.message));

      // if rate-limited (429)
      if (err.status === 429) {
        console.log(colour.magenta("⏳ Rate limited. Waiting 20 seconds..."));
        await new Promise((res) => setTimeout(res, 20000));
      }
    }
  }
}

run();
