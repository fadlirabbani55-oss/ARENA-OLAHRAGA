import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PRODUCTION_WEBHOOK =
  'https://automation-n8n.ayt7rd.easypanel.host/webhook/fc91e1ec-1d8f-4097-831b-80863ec97d5f';

const ALLOWED_WEBHOOK_HOST = 'automation-n8n.ayt7rd.easypanel.host';

function resolveAllowedWebhookUrl(envValue: string | undefined, fallback: string): string {
  const candidate = (envValue || '').trim() || fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' || parsed.hostname !== ALLOWED_WEBHOOK_HOST) {
      return fallback;
    }
    return parsed.toString();
  } catch {
    return fallback;
  }
}

const PRODUCTION_WEBHOOK_URL = resolveAllowedWebhookUrl(
  process.env.N8N_WEBHOOK_PRODUCTION_URL,
  DEFAULT_PRODUCTION_WEBHOOK,
);

function extractReplyText(payload: unknown): string | null {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const extracted = extractReplyText(item);
      if (extracted) return extracted;
    }
    return null;
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const preferredKeys = [
      'output',
      'reply',
      'response',
      'text',
      'message',
      'answer',
      'content',
      'result',
    ];

    for (const key of preferredKeys) {
      if (key in record) {
        const extracted = extractReplyText(record[key]);
        if (extracted) return extracted;
      }
    }

    if ('data' in record) {
      const extracted = extractReplyText(record.data);
      if (extracted) return extracted;
    }

    if ('json' in record) {
      const extracted = extractReplyText(record.json);
      if (extracted) return extracted;
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    const rawSessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
    const rawContext = Array.isArray(body?.spots) ? body.spots.slice(0, 20) : undefined;

    if (!rawMessage) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }

    if (rawMessage.length > 2000) {
      res.status(400).json({ error: 'Pesan terlalu panjang (maksimal 2.000 karakter).' });
      return;
    }

    const sessionId =
      /^[a-zA-Z0-9_-]{6,80}$/.test(rawSessionId)
        ? rawSessionId
        : `lsh-${Date.now().toString(36)}`;

    const webhookPayload = {
      chatInput: rawMessage,
      message: rawMessage,
      text: rawMessage,
      sessionId,
      source: 'Local Sports Hub',
      timestamp: new Date().toISOString(),
      ...(rawContext ? { spots: rawContext } : {}),
    };

    try {
      const upstreamResponse = await fetch(PRODUCTION_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain;q=0.9, */*;q=0.8',
        },
        body: JSON.stringify(webhookPayload),
        signal: AbortSignal.timeout(45000),
      });

      const contentType = upstreamResponse.headers.get('content-type') || '';
      const rawText = await upstreamResponse.text();

      if (!upstreamResponse.ok) {
        let upstreamDetail = '';
        try {
          const parsedErr = JSON.parse(rawText) as Record<string, unknown>;
          if (typeof parsedErr.message === 'string') {
            upstreamDetail = parsedErr.message;
          } else if (typeof parsedErr.hint === 'string') {
            upstreamDetail = parsedErr.hint;
          }
        } catch {
          upstreamDetail = rawText.slice(0, 200);
        }

        const friendlyError =
          upstreamResponse.status === 404
            ? 'Layanan asisten sedang tidak tersedia. Pastikan workflow sudah aktif.'
            : `Asisten tidak dapat merespons (status ${upstreamResponse.status}).${upstreamDetail ? ` (${upstreamDetail})` : ''}`;

        res.status(502).json({
          error: friendlyError,
          upstreamStatus: upstreamResponse.status,
        });
        return;
      }

      if (!rawText.trim()) {
        res.json({
          reply: 'Pesan telah diterima, namun asisten belum mengirimkan isi balasan.',
          sessionId,
        });
        return;
      }

      let parsedPayload: unknown = rawText;
      if (
        contentType.includes('application/json') ||
        rawText.trim().startsWith('{') ||
        rawText.trim().startsWith('[')
      ) {
        try {
          parsedPayload = JSON.parse(rawText);
        } catch {
          parsedPayload = rawText;
        }
      }

      const reply =
        extractReplyText(parsedPayload) ||
        (typeof parsedPayload === 'string'
          ? parsedPayload.trim()
          : JSON.stringify(parsedPayload, null, 2));

      res.json({
        reply,
        sessionId,
      });
    } catch (error) {
      const isTimeout =
        error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
      res.status(504).json({
        error: isTimeout
          ? 'Permintaan melewati batas waktu (45 detik). Silakan coba lagi.'
          : 'Gagal terhubung ke layanan asisten. Periksa koneksi Anda lalu coba lagi.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build tidak ditemukan.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Local Sports Hub server berjalan di http://0.0.0.0:${PORT}`);
  });
}

startServer();
