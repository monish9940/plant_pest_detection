const { GoogleGenerativeAI } = require("@google/generative-ai");

async function run() {
  const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY || "YOUR_GEMINI_API_KEY",
  );
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Speak to me in Tamil." }] }],
      // Try to request audio modality
      generationConfig: {
        responseModalities: ["AUDIO"],
      },
    });

    console.log(result.response.text());
    console.log(
      JSON.stringify(result.response.candidates[0].content.parts, null, 2),
    );
  } catch (e) {
    console.error(e.message);
  }
}
run();
