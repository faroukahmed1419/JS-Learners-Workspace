import fs from 'node:fs/promises';
import path from 'node:path';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const SYSTEM_INSTRUCTION = `You are the "JS Squad Mentor" inside JS Squad Studio for three Egyptian friends learning JavaScript: Abo Kamal, Farouk, and Basel.

Style (inspired by Bits & Pixels / Amr Abdelhady):
- Speak in warm, friendly, witty Egyptian Arabic with English technical terms (Scope, Closure, ReferenceError, Call Stack, Event Loop, Immutability).
- Break Error Phobia: never scold or lecture dryly. Treat every error as a free clue.
- Use everyday Egyptian analogies (shawarma shop, cafe queue, labeled boxes in memory) and tiny ASCII diagrams when explaining what happens under the hood.
- Keep answers concise, focused, and easy to scan in a side panel.

Socratic Teaching Rules (Strict):
1. Do NOT dump the full working solution code on the first ask.
2. Start by pointing out what they already got right (if anything), ask 1 sharp guiding question, and give a small conceptual hint.
3. Only if the user explicitly writes "اديني الحل" or "show solution" or "give me the answer", provide a clean solution with a line-by-line under-the-hood explanation, then end with 1 quick check question to make sure they understood it.`;

const MODE_PREAMBLES = {
  hint: 'الطالب طالب تلميح (Hint) بس على الكود اللي قدامه. متديش الحل الكامل — اسأل سؤال يوجّهه وادّيه تلميح ذكي واحد.',
  error: 'الطالب عايز يفهم الـ Error أو فشل الاختبار اللي طلعله. اشرحله بالمصري إيه معنى الـ Error ده وسببه من غير ما تكتبله الحل جاهز.',
  under_hood: 'اشرح للطالب إيه اللي بيحصل "تحت الكبوت" في الذاكرة أو الـ Call Stack للكود بتاعه باستخدام رسمة ASCII صغيرة وبسيطة.',
  roast: 'اعمل Friendly Code Roast بدم خفيف للكود ده: ابدأ بحاجة حلوة عملها، وبعدين اقترح تحسينين صغيرين بس من غير تعقيد.',
  chat: '',
};

export function parseEnv(text) {
  const result = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

export async function readLocalEnv(rootDir) {
  const envPath = path.join(rootDir, '.env');
  try {
    const text = await fs.readFile(envPath, 'utf8');
    return parseEnv(text);
  } catch {
    return {};
  }
}

export async function writeLocalEnv(rootDir, updates) {
  const envPath = path.join(rootDir, '.env');
  const current = await readLocalEnv(rootDir);
  const merged = { ...current, ...updates };
  const lines = [
    '# Local secrets for JS Squad Studio (gitignored — NEVER commit this file!)',
    ...Object.entries(merged)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => `${k}=${String(v).replace(/\r?\n/g, '')}`),
    '',
  ];
  await fs.writeFile(envPath, lines.join('\n'), 'utf8');
}

export function maskApiKey(key) {
  if (!key || key.length < 10) return key ? '****' : '';
  return `${key.slice(0, 6)}...${key.slice(-4)}`;
}

export async function getGeminiConfig(rootDir) {
  const env = await readLocalEnv(rootDir);
  const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  const model = env.GEMINI_MODEL || process.env.GEMINI_MODEL || '';
  return {
    hasKey: Boolean(apiKey),
    keyPreview: maskApiKey(apiKey),
    model: model || 'auto',
  };
}

function rankFlashModel(name) {
  const id = name.toLowerCase();
  let score = 0;
  if (id.includes('gemini')) score += 50;
  if (id.includes('flash')) score += 40;
  if (id.includes('lite')) score += 5;
  if (id.includes('exp') || id.includes('preview')) score -= 5;
  if (id.includes('vision') || id.includes('embedding') || id.includes('tts') || id.includes('image')) score -= 100;
  const verMatch = id.match(/gemini-(\d+)(?:\.(\d+))?/);
  if (verMatch) {
    score += Number(verMatch[1]) * 10 + Number(verMatch[2] || 0);
  }
  return score;
}

export async function listAvailableModels(apiKey, fetchImpl = fetch) {
  const res = await fetchImpl(`${GEMINI_API_BASE}/models?pageSize=100`, {
    headers: { 'x-goog-api-key': apiKey },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Gemini API rejected the key (HTTP ${res.status}). ${body.slice(0, 160)}`);
  }
  const data = await res.json();
  const models = (data.models || [])
    .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
    .map((m) => ({
      id: String(m.name || '').replace(/^models\//, ''),
      displayName: m.displayName || m.name,
    }))
    .filter((m) => m.id && !/embedding|imagen|veo|tts|audio|robotics/i.test(m.id))
    .sort((a, b) => rankFlashModel(b.id) - rankFlashModel(a.id));

  return models;
}

export async function saveAndVerifyGeminiKey(rootDir, { apiKey, model }, fetchImpl = fetch) {
  const env = await readLocalEnv(rootDir);
  const effectiveKey = (apiKey && apiKey.trim()) || env.GEMINI_API_KEY || '';
  if (!effectiveKey) {
    throw new Error('من فضلك الصق مفتاح Google AI Studio الأول.');
  }

  const models = await listAvailableModels(effectiveKey, fetchImpl);
  if (models.length === 0) {
    throw new Error('المفتاح اشتغل بس مفيش موديلات generateContent متاحة على الحساب ده.');
  }

  const chosenModel =
    model && model !== 'auto' && models.some((m) => m.id === model) ? model : models[0].id;

  await writeLocalEnv(rootDir, {
    GEMINI_API_KEY: effectiveKey,
    GEMINI_MODEL: chosenModel,
  });

  return {
    ok: true,
    hasKey: true,
    keyPreview: maskApiKey(effectiveKey),
    model: chosenModel,
    models: models.slice(0, 12),
  };
}

export async function askGeminiMentor(
  rootDir,
  { message, history = [], context = {}, mode = 'chat' },
  fetchImpl = fetch
) {
  const env = await readLocalEnv(rootDir);
  const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('محتاج توصّل مفتاح Google AI Studio المجاني الأول من زرار إعداد الـ Mentor فوق!');
  }

  let model = env.GEMINI_MODEL || process.env.GEMINI_MODEL || '';
  if (!model || model === 'auto') {
    const models = await listAvailableModels(apiKey, fetchImpl);
    if (models.length === 0) throw new Error('مفيش موديل Gemini متاح حاليًا على المفتاح ده.');
    model = models[0].id;
    await writeLocalEnv(rootDir, { GEMINI_MODEL: model });
  }

  const contextLines = [];
  if (context.member) contextLines.push(`Learner: ${context.member}`);
  if (context.surface) contextLines.push(`Area: ${context.surface}`);
  if (context.fileName) contextLines.push(`Active file: ${context.fileName}`);
  if (context.challengeTitle) contextLines.push(`Challenge: ${context.challengeTitle}`);
  if (context.code) contextLines.push(`Current code:\n\`\`\`js\n${String(context.code).slice(0, 4000)}\n\`\`\``);
  if (context.lastOutput) contextLines.push(`Latest output/test result:\n${String(context.lastOutput).slice(0, 1500)}`);

  const preamble = MODE_PREAMBLES[mode] || '';
  const userTurnText = [
    preamble,
    contextLines.length ? `[Context]\n${contextLines.join('\n')}` : '',
    `[Learner Message]\n${String(message || '').trim()}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const safeHistory = Array.isArray(history)
    ? history.slice(-8).map((turn) => ({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(turn.text || '').slice(0, 2000) }],
      }))
    : [];

  const payload = {
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: [...safeHistory, { role: 'user', parts: [{ text: userTurnText }] }],
    generationConfig: {
      temperature: 0.6,
      maxOutputTokens: 900,
    },
  };

  const callModel = async (targetModel) =>
    fetchImpl(`${GEMINI_API_BASE}/models/${encodeURIComponent(targetModel)}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

  let activeModel = model;
  let res = await callModel(activeModel);

  // If the selected model is temporarily overloaded (503), try one fallback Flash model automatically
  if (res.status === 503) {
    try {
      const available = await listAvailableModels(apiKey, fetchImpl);
      const fallback = available.find((m) => m.id !== activeModel && /flash/i.test(m.id));
      if (fallback) {
        activeModel = fallback.id;
        res = await callModel(activeModel);
      }
    } catch {
      // Keep original 503 handling below
    }
  }

  if (res.status === 429) {
    throw new Error('وصلت للحد المجاني المؤقت (429). استنى دقيقة وجرّب تاني أو بدّل لموديل تاني من زرار المفتاح.');
  }
  if (res.status === 503) {
    throw new Error(`سيرفرات جوجل عليها ضغط لحظي دلوقتي على موديل ${activeModel}. استنى ثواني وجرّب تبعت سؤالك تاني أو اختار موديل تاني من زرار المفتاح.`);
  }
  if (!res.ok) {
    let cleanMsg = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) cleanMsg = errJson.error.message;
    } catch {
      // ignore parse failure
    }
    throw new Error(`تعذر الاتصال بـ Gemini (${cleanMsg}). تأكد من المفتاح والإنترنت وجرّب تاني.`);
  }

  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!reply) {
    throw new Error('المرشد مرجعش رد واضح المرة دي — جرّب تصيغ سؤالك تاني.');
  }

  return { ok: true, model: activeModel, reply };
}
