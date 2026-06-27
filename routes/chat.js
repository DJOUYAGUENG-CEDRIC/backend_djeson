import { Router } from "express";
import { Mistral } from "@mistralai/mistralai";
import { SYSTEM_PROMPT } from "../config/systemPrompt.js";

const router = Router();

// Initialisation du client Mistral avec la clé API depuis les variables d'environnement
const mistral = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

// Longueur maximale autorisée pour un message utilisateur (anti-abus)
const MAX_MESSAGE_LENGTH = 2000;

// Nombre maximum de messages d'historique transmis à Mistral
const MAX_HISTORY_LENGTH = 20;

// POST /api/chat
// Body : { message: string, history: Array<{role: "user"|"assistant", content: string}> }
router.post("/chat", async (req, res) => {
  const { message, history = [] } = req.body;

  // Validation : message obligatoire
  if (!message || typeof message !== "string" || message.trim() === "") {
    return res.status(400).json({ error: "Le champ 'message' est requis et ne peut pas être vide." });
  }

  // Validation : limite de taille pour éviter les abus
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Le message ne doit pas dépasser ${MAX_MESSAGE_LENGTH} caractères.`,
    });
  }

  try {
    // On garde uniquement les 20 derniers échanges pour ne pas dépasser la fenêtre de contexte
    const trimmedHistory = history.slice(-MAX_HISTORY_LENGTH);

    // Construction des messages : system prompt + historique + nouveau message
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...trimmedHistory,
      { role: "user", content: message.trim() },
    ];

    const response = await mistral.chat.complete({
      model: "mistral-small-latest",
      messages,
    });

    const reply = response.choices[0]?.message?.content ?? "";

    return res.json({ reply });
  } catch (err) {
    // On logue l'erreur complète côté serveur mais on n'expose jamais les détails au client
    console.error("[chat] Erreur lors de l'appel Mistral :", err.message ?? err);

    return res.status(500).json({
      error: "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
    });
  }
});

export default router;
