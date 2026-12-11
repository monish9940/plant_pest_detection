const axios = require("axios");

async function testMurf() {
  const url = "https://api.murf.ai/v1/speech/generate";
  const apiKey = process.env.MURF_API_KEY || "YOUR_MURF_API_KEY";

  try {
    const response = await axios.post(
      url,
      {
        voiceId: "ta-IN-suresh",
        style: "Conversational",
        text: "வணக்கம்! எப்படி இருக்கிறீர்கள்?",
        format: "MP3",
      },
      {
        headers: {
          "Content-Type": "application/json",
          "api-key": apiKey,
          Accept: "application/json",
        },
      },
    );

    console.log("Success! Audio URL:", response.data.audioFile);
  } catch (error) {
    console.error(
      "Error:",
      error.response ? error.response.data : error.message,
    );
  }
}

testMurf();
