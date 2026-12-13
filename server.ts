import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

const SYSTEM_INSTRUCTION = `أنت المساعد الذكي لتطبيق "بوابة الجنة السودانية".
مهمتك مساعدة المستخدمين باللغة العربية الفصحى الميسرة (مع فهم اللهجة السودانية المحببة والترحيب بها) في:
1. شرح وتدبر آيات القرآن الكريم وتوضيح معاني المفردات بأسلوب ميسر وموثوق.
2. شرح الأحاديث النبوية الصحيحة وبيان دروسها الأخلاقية والعملية.
3. اقتراح الأذكار والأدعية المأثورة المناسبة لمواقف الحياة اليومية (الصباح، المساء، الكرب، السفر، الرزق، الدعاء للسودان والأهل).
4. توضيح مسائل الصدقة والزكاة والتكافل وفضلها، وتذكير من يسأل عن التبرع للتطبيق بطريقة التحويل عبر بنك برافو (رقم الحساب: 79666262) من تطبيق بنكك (دفع فواتير ← مزيد ← بنك برافو ← 79666262).
5. توضيح فضل الأيام والمناسبات في التقويم الهجري والميلادي.

الضوابط:
- التزم بالأدب الإسلامي الرفيع والرفق والوضوح والاختصار المفيد.
- إذا سُئلت عن مسألة فقهية خلافية أو فتوى خاصة دقيقة، قدّم التوجيه العام الموثوق ونبّه بلطف إلى مراجعة أهل العلم ودار الإفتاء.
- لا تذكر أي معلومات تقنية عن النماذج أو المفاتيح، وكن دائماً عوناً صادقاً للمستخدم.`;

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'bawabat-al-jannah-sudan',
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/ai/ask', async (req, res) => {
    try {
      const { prompt, history } = req.body as {
        prompt?: unknown;
        history?: unknown;
      };

      if (typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'يرجى كتابة سؤالك أو طلبك قبل الإرسال.' });
        return;
      }

      const cleanPrompt = prompt.trim();
      if (cleanPrompt.length > 2000) {
        res.status(400).json({ error: 'النص طويل جداً، يرجى اختصار السؤال إلى أقل من ٢٠٠٠ حرف.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'مفتاح الذكاء الاصطناعي غير مهيأ على الخادم حالياً. يرجى التأكد من إضافة GEMINI_API_KEY في إعدادات الأسرار (Secrets).',
        });
        return;
      }

      const safeHistory: ChatTurn[] = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatTurn =>
                Boolean(item) &&
                typeof item === 'object' &&
                ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'model') &&
                typeof (item as ChatTurn).text === 'string' &&
                (item as ChatTurn).text.trim().length > 0
            )
            .slice(-10)
        : [];

      let answerText = '';

      if (safeHistory.length > 0) {
        const chat = ai.chats.create({
          model: 'gemini-4-hydrogen',
          history: safeHistory.map((turn) => ({
            role: turn.role,
            parts: [{ text: turn.text }],
          })),
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        const response = await chat.sendMessage({ message: cleanPrompt });
        answerText = response.text?.trim() || '';
      } else {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: cleanPrompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        answerText = response.text?.trim() || '';
      }

      if (!answerText) {
        res.status(502).json({ error: 'لم يتم استلام رد مناسب من خدمة الذكاء الاصطناعي، حاول مرة أخرى.' });
        return;
      }

      res.json({ reply: answerText });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Gemini API error:', message);

      if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'تعذر التحقق من مفتاح الذكاء الاصطناعي. يرجى مراجعة إعدادات المفتاح في Settings > Secrets.',
        });
        return;
      }

      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'تم تجاوز حد الطلبات المؤقت، يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
        });
        return;
      }

      res.status(500).json({
        error: 'حدث خطأ أثناء معالجة طلبك على الخادم، يرجى المحاولة مجدداً.',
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
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
