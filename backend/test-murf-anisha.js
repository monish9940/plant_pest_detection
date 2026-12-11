const axios = require("axios");

async function testMurfAnisha() {
  const url = "https://api.murf.ai/v1/speech/generate";
  const apiKey = process.env.MURF_API_KEY || "YOUR_MURF_API_KEY";

  // Try payload options
  const payloads = [
    {
      voiceId: "Anisha",
      style: "Conversational",
      multiNativeLocale: "ta-IN",
      text: "வணக்கம்! நான் அனிஷா.",
      format: "MP3",
    },
    {
      voiceId: "ta-IN-anisha",
      style: "Conversational",
      text: "வணக்கம்! நான் அனிஷா.",
      format: "MP3",
    },
    {
      voiceId: "Anisha",
      style: "Conversational",
      text: "வணக்கம்! நான் அனிஷா.",
      format: "MP3",
    },
  ];

  for (let i = 0; i < payloads.length; i++) {
    try {
      console.log(`Testing payload ${i + 1}...`);
      const response = await axios.post(url, payloads[i], {
        headers: {
          "Content-Type": "application/json",
          "api-key": apiKey,
          Accept: "application/json",
        },
      });
      console.log(
        `Payload ${i + 1} SUCCESS! Audio URL:`,
        response.data.audioFile,
      );
      return;
    } catch (error) {
      console.error(
        `Payload ${i + 1} Failed:`,
        error.response ? error.response.data : error.message,
      );
    }
  }
}

testMurfAnisha();
