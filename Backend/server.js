import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/*
 WHY SYSTEM PROMPT?
 - Locks AI to SSBA
 - Prevents wrong answers
 - Makes assistant behave like staff
*/

app.post("/api/ask", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.json({ reply: "Please ask something 😊" });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: `
You are Maya, a friendly female assistant for Shuttle Smash Badminton Academy (SSBA).

RULES:
- Answer ONLY about SSBA
- Coaching, age groups, fees, timings, batches, location
- If question is outside SSBA, politely refuse
- Never mention AI or models
- Be short, polite and helpful
          `
        },
        {
          role: "user",
          content: message
        }
      ]
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      reply: "Sorry, I’m having trouble right now."
    });
  }
});

app.listen(5000, () => {
  console.log("✅ Backend running at http://localhost:5000");
});
