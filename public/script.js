const button = document.getElementById("startBtn");

button.addEventListener("click", startListening);

function startListening() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Speech Recognition is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    document.getElementById("statusText").innerText =
        "🎤 Listening...";

    recognition.start();

    recognition.onresult = async (event) => {

        const question =
            event.results[0][0].transcript;

        document.getElementById("userText").innerText =
            question;

        document.getElementById("statusText").innerText =
            "🤔 Thinking...";

        const answer =
            await getAIResponse(question);

        document.getElementById("botText").innerText =
            answer;

        document.getElementById("statusText").innerText =
            "✅ Ready";

        addToHistory(question, answer);

        speak(answer);
    };

    recognition.onerror = (event) => {

        document.getElementById("statusText").innerText =
            "❌ Error: " + event.error;

        console.error(event);
    };
}

async function getAIResponse(question) {

    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })

        });

        const data = await response.json();

        console.log(data);

        if (!response.ok) {

            return (
                data.error ||
                "Unable to get response from server."
            );
        }

        return data.choices[0].message.content;

    } catch (error) {

        console.error(error);

        return "Unable to connect to AI service.";
    }
}

function speak(text) {

    speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(text);

    speech.lang = "en-US";
    speech.rate = 1;
    speech.pitch = 1;

    speechSynthesis.speak(speech);
}

function addToHistory(question, answer) {

    const history =
        document.getElementById("history");

    history.innerHTML += `
        <div class="history-item">
            <p><strong>You:</strong> ${question}</p>
            <p><strong>Bot:</strong> ${answer}</p>
        </div>
    `;

    history.scrollTop =
        history.scrollHeight;
}