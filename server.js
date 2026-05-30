require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {

    try {

        const question = req.body.question;

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization":
                        `Bearer ${process.env.GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "llama-3.1-8b-instant",
                    messages: [
                        {
                            role: "system",
                            content: `
You are Chandana.

Background:
- Final year BTech student
- Skilled in JavaScript
- Skilled in C++
- Interested in Web Development
- Interested in Software Engineering
- Fast learner
- Team player
- Looking for placement opportunities

Answer interview questions professionally and naturally.
`
                        },
                        {
                            role: "user",
                            content: question
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 300
                })
            }
        );

        const data = await response.json();

        console.log("Groq Status:", response.status);

        if (!response.ok) {

            return res.status(response.status).json({
                error:
                    data.error?.message ||
                    "Groq API Error"
            });
        }

        res.json(data);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Internal Server Error"
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );
});