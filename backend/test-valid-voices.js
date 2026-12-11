const axios = require("axios");

async function testVoices() {
  const url = "https://api.murf.ai/v1/speech/generate";
  const apiKey = process.env.MURF_API_KEY || "YOUR_MURF_API_KEY";

  const testCases = [
    {
      voiceId: "ta-IN-iniya",
      style: "Conversational",
      multiNativeLocale: "ta-IN",
      text: "வணக்கம்! நான் இனியா.",
    },
    {
      voiceId: "ta-IN-abirami",
      style: "Conversational",
      multiNativeLocale: "ta-IN",
      text: "வணக்கம்! நான் அபிராமி.",
    },
    {
      voiceId: "ta-IN-suresh",
      style: "Conversational",
      multiNativeLocale: "ta-IN",
      text: "வணக்கம்! நான் சுரேஷ்.",
    },
  ];

  for (const c of testCases) {
    try {
      const res = await axios.post(
        url,
        { ...c, format: "MP3" },
        {
          headers: { "Content-Type": "application/json", "api-key": apiKey },
        },
      );
      console.log(`Success for ${c.voiceId}:`, res.data.audioFile);
    } catch (err) {
      console.error(
        `Error for ${c.voiceId}:`,
        err.response ? err.response.data : err.message,
      );
    }
  }
}

testVoices();
