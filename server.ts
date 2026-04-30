import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fileUpload from "express-fileupload";
import { PDFDocument } from "pdf-lib";
import { GoogleGenerativeAI } from "@google/generative-ai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(fileUpload());

  // API Routes
  app.post("/api/trim-pdf", async (req: any, res) => {
    try {
      if (!req.files || !req.files.pdf) {
        return res.status(400).json({ error: "No PDF uploaded" });
      }

      const pdfFile = req.files.pdf as any;
      const pagesToKeep = JSON.parse(req.body.pages) as number[]; // 1-indexed

      const pdfDoc = await PDFDocument.load(pdfFile.data);
      const newPdfDoc = await PDFDocument.create();

      const copiedPages = await newPdfDoc.copyPages(
        pdfDoc,
        pagesToKeep.map((p) => p - 1)
      );
      copiedPages.forEach((page) => newPdfDoc.addPage(page));

      const pdfBytes = await newPdfDoc.save();
      res.contentType("application/pdf");
      res.send(Buffer.from(pdfBytes));
    } catch (error) {
      console.error("PDF Trimming Error:", error);
      res.status(500).json({ error: "Failed to trim PDF" });
    }
  });

  // Proxy for Gemini API to keep keys server-side (optional, but safer)
  // However, the instructions say to use process.env.GEMINI_API_KEY directly in client for Vite
  // But for "not prototype" features, we can handle complex logic here.

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
