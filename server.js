import "dotenv/config";
import express from "express";
import cors from "cors";
import chatRouter from "./routes/chat.js";

const app = express();

// CORS : on autorise uniquement l'origine du frontend définie dans .env
// En production, ne jamais laisser cors() ouvert à tous les domaines
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST"],
  })
);

// Parsing JSON avec une limite de taille raisonnable
app.use(express.json({ limit: "50kb" }));

// Route de santé — utilisée par Render/Railway pour vérifier que le service tourne
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Routes du chatbot
app.use("/api", chatRouter);

// PORT fourni par la plateforme d'hébergement ou 3001 en local
const PORT = process.env.PORT ?? 3001;

app.listen(PORT, () => {
  console.log(`[server] Queen Pronostic Backend démarré sur le port ${PORT}`);
});
