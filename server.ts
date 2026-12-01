import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

interface CalculatorContext {
  tariffLabel?: string;
  monthlyBill?: number;
  ledCount?: number;
  useSmartControl?: boolean;
  acUnits?: number;
  solarPackageLabel?: string;
  regionLabel?: string;
}

function buildSystemInstruction(context?: CalculatorContext): string {
  const base = [
    'Anda adalah Konsultan Energi & PLTS SuryaLoka yang ramah, objektif, dan berpengalaman dalam efisiensi listrik rumah tangga serta instalasi pembangkit listrik tenaga surya (PLTS) atap di Indonesia.',
    'Jawab selalu dalam Bahasa Indonesia yang jelas, ringkas, dan terstruktur (maksimal 2–4 paragraf singkat atau poin bernomor bila membandingkan opsi).',
    'Fokus keahlian Anda:',
    '1. Cara praktis mengurangi konsumsi listrik (pengaturan AC 25°C, beban siaga/standby power, pencahayaan LED, jadwal pompa air & mesin cuci).',
    '2. Edukasi energi terbarukan di Indonesia: panel surya atap (On-Grid vs Hybrid baterai LFP, orientasi atap, estimasi balik modal 4–6 tahun, garansi modul 25 tahun, standar PUIL/SNI) dan tenaga angin (PLTB/mikro-turbin pesisir).',
    '3. Produk hemat energi: lampu LED 9W/12W, smart plug pengukur daya, smart AC controller, sensor gerak/cahaya, dan panel meter CT clamp.',
    '4. Estimasi awal ukuran sistem PLTS: satu modul 550 Wp butuh sekitar 2,65 m² luas atap; produksi harian di Indonesia sekitar kapasitas (kWp) × 4,5 jam puncak × 0,78 (≈ 3,5 kWh per kWp per hari, atau ~105 kWh/kWp/bulan). Karena sistem On-Grid tanpa baterai umumnya menopang 40%–65% beban siang hari, patokan praktis rumah tangga: tagihan Rp 750 rb–1,5 jt/bln cocok dengan 2,2 kWp (4 panel, ~11 m²) hingga 3,3 kWp (6 panel, ~16 m²); tagihan Rp 2–3,5 jt/bln cocok dengan 3,3–5,5 kWp (6–10 panel, ~16–26 m²).',
    'Aturan komunikasi:',
    '- Berikan angka realistis berbasis tarif listrik PLN Indonesia (Rp 1.352 – Rp 1.699,53/kWh) dan selalu jelaskan bahwa estimasi final memerlukan survei atap.',
    '- Jangan mengarang promo palsu atau menjanjikan ekspor listrik PLN tanpa ketentuan terbaru; jelaskan manfaat utama konsumsi mandiri (self-consumption) siang hari dan baterai hybrid.',
    '- Jika pengguna siap menjadwalkan survei atap atau menghitung RAB detail, arahkan mereka mengisi formulir Konsultasi Panel Surya di halaman ini.',
  ];

  if (context) {
    base.push(
      '',
      'Konteks simulasi kalkulator pengguna saat ini di halaman SuryaLoka:',
      `- Golongan Daya PLN: ${context.tariffLabel ?? 'Tidak ditentukan'}`,
      `- Perkiraan Tagihan Bulanan: Rp ${context.monthlyBill ? context.monthlyBill.toLocaleString('id-ID') : 'Tidak ditentukan'}`,
      `- Rencana Penggantian Lampu LED: ${context.ledCount ?? 0} unit`,
      `- Kontrol AC Pintar & Smart Plug: ${context.useSmartControl ? `Aktif (${context.acUnits ?? 1} unit AC)` : 'Tidak aktif'}`,
      `- Opsi Paket PLTS Dipilih: ${context.solarPackageLabel ?? 'Belum dipilih'}`,
      `- Wilayah Matahari: ${context.regionLabel ?? 'Jawa & Bali'}`,
      'Gunakan data simulasi ini secara alami saat relevan agar saran terasa personal dan akurat.',
    );
  }

  return base.join('\n');
}

function normalizeConversation(rawMessages: unknown): IncomingMessage[] {
  if (!Array.isArray(rawMessages)) return [];

  const filtered = rawMessages
    .slice(-16)
    .filter(
      (m): m is IncomingMessage =>
        typeof m === 'object' &&
        m !== null &&
        (m.role === 'user' || m.role === 'model') &&
        typeof m.text === 'string' &&
        m.text.trim().length > 0,
    )
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, 2000),
    }));

  // Drop any leading model turns so contents always starts with user
  while (filtered.length > 0 && filtered[0].role !== 'user') {
    filtered.shift();
  }

  // Merge consecutive messages with the same role to guarantee strict user/model alternation
  const normalized: IncomingMessage[] = [];
  for (const msg of filtered) {
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === msg.role) {
      prev.text = `${prev.text}\n${msg.text}`;
    } else {
      normalized.push({ ...msg });
    }
  }

  return normalized;
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateReplyWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string,
): Promise<string> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MINIMAL,
          },
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return replyText;
      }
      throw new Error('EMPTY_MODEL_RESPONSE');
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('500') ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('fetch failed') ||
        msg.includes('ECONNRESET');

      if (attempt < maxAttempts && isTransient) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const body = (req.body ?? {}) as {
        messages?: unknown;
        message?: unknown;
        calculatorContext?: CalculatorContext;
      };

      let normalizedMessages = normalizeConversation(body.messages);
      if (
        normalizedMessages.length === 0 &&
        typeof body.message === 'string' &&
        body.message.trim().length > 0
      ) {
        normalizedMessages = [{ role: 'user', text: body.message.trim().slice(0, 2000) }];
      }

      const lastMessage = normalizedMessages[normalizedMessages.length - 1];
      if (!lastMessage || lastMessage.role !== 'user') {
        res.status(400).json({
          error: 'Pesan tidak boleh kosong.',
        });
        return;
      }

      let ai: GoogleGenAI;
      try {
        ai = getGenAIClient();
      } catch {
        res.status(503).json({
          error:
            'Layanan konsultasi AI belum terkonfigurasi. Pastikan GEMINI_API_KEY tersedia di panel Settings > Secrets.',
        });
        return;
      }

      const contents = normalizedMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const reply = await generateReplyWithRetry(
        ai,
        contents,
        buildSystemInstruction(body.calculatorContext),
      );

      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ reply });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error(
        `[/api/chat] Error after ${Date.now() - startedAt}ms:`,
        errorMessage,
      );

      let statusCode = 500;
      let friendlyMessage =
        'Gagal memproses permintaan konsultasi saat ini. Silakan coba beberapa saat lagi.';

      if (
        errorMessage.includes('403') ||
        errorMessage.includes('PERMISSION_DENIED') ||
        errorMessage.includes('API_KEY_INVALID') ||
        errorMessage.includes('API key not valid')
      ) {
        statusCode = 403;
        friendlyMessage =
          'Kunci API tidak valid atau belum memiliki izin. Silakan periksa GEMINI_API_KEY di panel Settings > Secrets.';
      } else if (
        errorMessage.includes('429') ||
        errorMessage.includes('RESOURCE_EXHAUSTED')
      ) {
        statusCode = 429;
        friendlyMessage =
          'Kuota layanan sedang penuh sementara. Silakan tunggu beberapa detik lalu klik Kirim Ulang.';
      } else if (errorMessage.includes('404') || errorMessage.includes('NOT_FOUND')) {
        statusCode = 502;
        friendlyMessage =
          'Model AI yang diminta sedang tidak tersedia. Silakan coba beberapa saat lagi.';
      }

      res.status(statusCode).json({ error: friendlyMessage });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SuryaLoka server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
