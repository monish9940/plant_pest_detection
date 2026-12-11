const { GoogleGenerativeAI } = require("@google/generative-ai");
const VoiceSession = require("../models/VoiceSession");

exports.voiceChat = async (req, res, next) => {
  try {
    const { message, language, sessionId } = req.body;

    let session;
    if (sessionId) {
      session = await VoiceSession.findById(sessionId);
    }

    if (!session) {
      session = await VoiceSession.create({
        userId: req.user.id,
        language: language || "en",
        messages: [],
      });
    }

    const GEMINI_KEYS = [process.env.GEMINI_API_KEY].filter(Boolean);

    const systemPrompt = `You are an expert agricultural AI assistant for the LeafLens AI precision farming platform. You help farmers with crop disease identification, treatment recommendations, fertilizer advice, weather-based risk assessment, and general farming guidance. Be concise, practical, and farmer-friendly.
CRITICAL INSTRUCTION: The user has selected their language preference as: ${language === "ta" ? "Tamil" : "English"}. YOU MUST REPLY ENTIRELY IN ${language === "ta" ? "TAMIL" : "ENGLISH"}, regardless of what language the user types their prompt in.`;

    // Build chat history
    const history = session.messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    let responseText = "";
    let success = false;
    let lastError = null;

    for (const apiKey of GEMINI_KEYS) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: "gemini-flash-latest",
          systemInstruction: systemPrompt,
        });

        const chat = model.startChat({
          history: history,
        });

        const result = await chat.sendMessage(message);
        responseText = result.response.text();
        success = true;
        break; // Stop trying keys if successful
      } catch (error) {
        lastError = error;
        // Check if error is a rate limit or quota error (usually 429)
        if (
          error.message &&
          (error.message.includes("429") ||
            error.message.includes("quota") ||
            error.message.includes("rate limit"))
        ) {
          console.warn(
            "[Gemini API] Rate limit reached for a key, rotating to the next available key...",
          );
          continue;
        } else {
          // If it's another kind of error (like bad request), throw it immediately
          throw error;
        }
      }
    }

    if (!success) {
      throw lastError || new Error("All Gemini API keys exhausted or failed.");
    }

    // Push messages to session
    session.messages.push({ role: "user", content: message });
    session.messages.push({ role: "assistant", content: responseText });
    await session.save();

    res.json({
      success: true,
      data: {
        response: responseText,
        sessionId: session._id,
        language: session.language,
      },
    });
  } catch (error) {
    console.error("[VoiceController] Error in voiceChat:", error);
    next(error);
  }
};

exports.getVoiceSessions = async (req, res, next) => {
  try {
    const sessions = await VoiceSession.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
};

const axios = require("axios");

exports.generateTts = async (req, res, next) => {
  try {
    const { text, language } = req.body;
    if (!text) {
      return res
        .status(400)
        .json({ success: false, error: "Text parameter is required" });
    }

    const cleanText = text
      .replace(/[\u{1F600}-\u{1F6FF}]/gu, "")
      .substring(0, 300);

    const murfKey = process.env.MURF_API_KEY;
    if (!murfKey || murfKey.includes("YOUR_MURF_API_KEY")) {
      return res.status(503).json({
        success: false,
        error: "Murf API key is missing or not configured on the backend.",
      });
    }

    const voiceId = language === "ta" ? "ta-IN-suresh" : "en-US-natalie";

    const response = await axios.post(
      "https://api.murf.ai/v1/speech/generate",
      {
        voiceId: voiceId,
        style: "Conversational",
        multiNativeLocale: language === "ta" ? "ta-IN" : undefined,
        text: cleanText,
        format: "MP3",
      },
      {
        headers: {
          "Content-Type": "application/json",
          "api-key": murfKey,
          Accept: "application/json",
        },
      },
    );

    if (response.data && response.data.audioFile) {
      return res.json({ success: true, audioUrl: response.data.audioFile });
    } else {
      throw new Error("No audioFile returned from Murf API");
    }
  } catch (error) {
    console.error(
      "[VoiceController] Error in generateTts:",
      JSON.stringify(error.response?.data || error.message),
    );
    res.status(500).json({
      success: false,
      error: error.response?.data?.message || "TTS Generation failed",
    });
  }
};
