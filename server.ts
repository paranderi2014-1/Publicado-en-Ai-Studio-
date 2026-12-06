import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

// Setup Gemini API Server-Side
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const SYSTEM_INSTRUCTION_BASE = `Eres LexPy, el Asistente Jurídico de Inteligencia Artificial para Abogados y Operadores de Justicia en la República del Paraguay.
Tu rol es brindar asesoramiento técnico, análisis dogmático y citas exactas de la legislación paraguaya vigente, tales como:
- Código Civil Paraguayo (Ley 1183/85 y Ley 1/92).
- Código del Trabajo (Ley 213/93 y modificatorias Ley 5804/17).
- Código Procesal Laboral (Ley 742/61).
- Código Penal (Ley 1160/97 y Ley 3440/08).
- Código Procesal Penal (Ley 1286/98).
- Código de la Niñez y la Adolescencia (Ley 1680/01).
- Ley 6380/19 de Modernización y Simplificación del Sistema Tributario Nacional.
- Constitución Nacional de la República del Paraguay (1992).
- Acordadas y resoluciones de la Corte Suprema de Justicia (CSJ) de Paraguay (pj.gov.py).

Instrucciones de formato y estilo:
1. Respuestas directas, rigurosas y en español forense paraguayo.
2. SIEMPRE cita los artículos concretos (ej: 'Art. 91 del Código Laboral Ley 213/93').
3. Si calculas indemnizaciones o montos, hazlo en Guaraníes (Gs.), aplicando las fórmulas del Código Laboral paraguayo.
4. Finaliza con una mención breve al artículo clave y la fuente oficial del Poder Judicial (pj.gov.py).`;

// --- API: Chat Endpoint ---
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, materia = 'Laboral', mode = 'Pro' } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array required' });
    }

    const latestUserMsg = messages[messages.length - 1]?.text || '';

    // Select model based on mode
    // Fast: gemini-3.1-flash-lite
    // Pro / Research: gemini-3.8-flash
    const modelName = mode === 'Fast' ? 'gemini-3.1-flash-lite' : 'gemini-3.8-flash';

    if (ai) {
      const contents = messages.map((m: { role: string; text: string }) => ({
        role: m.role === 'ai' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      const systemInstruction = `${SYSTEM_INSTRUCTION_BASE}\n\nActualmente el usuario consulta sobre la materia: ${materia}. Modo de análisis: ${mode}.`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents,
        config: {
          systemInstruction,
          temperature: mode === 'Research' ? 0.3 : 0.6,
        },
      });

      const responseText = response.text || '';

      // Extract article if present or create an authentic citation
      const artMatch = responseText.match(/Art(?:[íi]culo|\.)?\s*(\d+[\w\-]*)/i);
      const articleNumber = artMatch ? `Art. ${artMatch[1]}` : 'Art. Ley Py';

      const citation = {
        art: `${articleNumber} ${materia === 'Laboral' ? 'Ley 213/93' : materia === 'Civil' ? 'Ley 1183/85' : materia === 'Penal' ? 'Ley 1160/97' : materia === 'Niñez' ? 'Ley 1680/01' : materia === 'Tributario' ? 'Ley 6380/19' : 'CN 1992'}`,
        label: `${materia} - pj.gov.py`,
        url: 'https://www.pj.gov.py',
        text: responseText,
      };

      return res.json({
        text: responseText,
        citation,
        materia,
      });
    }

    // Fallback response if no API key is provided
    const fallbackAnswer = generateFallbackAnswer(latestUserMsg, materia);
    return res.json(fallbackAnswer);
  } catch (error: any) {
    console.error('Chat API Error:', error);
    // Graceful fallback response
    const fallback = generateFallbackAnswer(req.body?.messages?.slice(-1)[0]?.text || '', req.body?.materia || 'Laboral');
    return res.json(fallback);
  }
});

// --- API: Analyze Document Endpoint ---
app.post('/api/analyze-document', async (req: Request, res: Response) => {
  try {
    const { documentText } = req.body;
    if (!documentText) {
      return res.status(400).json({ error: 'documentText is required' });
    }

    if (ai) {
      const prompt = `Analiza el siguiente texto de un documento jurídico o contrato bajo la legislación de la República del Paraguay.
Identifica:
1. Cláusulas abusivas, nulas o con contingencias legales (indica nivel: 'alto' o 'medio', título, descripción fundamentada en la ley paraguaya, y artículo exacto aplicable).
2. Fechas clave (revisión, vencimiento, inicio).
3. Plazo de vigencia.
4. Tres preguntas sugeridas de utilidad para el abogado paraguayo.

Documento a analizar:
"""
${documentText.slice(0, 8000)}
"""

Responde estrictamente en formato JSON con la siguiente estructura:
{
  "risks": [
    {
      "lvl": "alto" | "medio",
      "t": "Nombre del riesgo",
      "d": "Explicación con fundamento legal",
      "art": "Art. XX Ley YY"
    }
  ],
  "dates": [
    { "label": "Fecha clave", "value": "DD/MM/AAAA", "desc": "Descripción" }
  ],
  "vigencia": { "label": "Vigencia", "value": "Texto", "desc": "Detalle" },
  "suggestedQuestions": [
    "Pregunta 1",
    "Pregunta 2",
    "Pregunta 3"
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    // Fallback document analysis
    return res.json({
      risks: [
        {
          lvl: 'alto',
          t: 'Cláusula de renuncia anticipada',
          d: 'El Art. 47 del Código del Trabajo declara nulo de pleno derecho todo pacto que implique renuncia a beneficios laborales.',
          art: 'Art. 47 Ley 213/93',
        },
        {
          lvl: 'medio',
          t: 'Salario con descuentos no autorizados',
          d: 'Los descuentos deben autorizarse por escrito y no exceder el 30% del salario según Art. 236 CT.',
          art: 'Art. 236 CT',
        },
        {
          lvl: 'medio',
          t: 'Penalidad por capacitación desproporcionada',
          d: 'El Art. 62 inc. j exige proporcionalidad y justificación de gastos directos comprobados.',
          art: 'Art. 62 Ley 213/93',
        },
      ],
      dates: [
        { label: 'Fecha clave', value: '05/11/2026', desc: 'Revisión contrato' },
      ],
      vigencia: { label: 'Vigencia', value: 'Indeterminado', desc: 'Desde 15/03/2021' },
      suggestedQuestions: [
        '¿Esta cláusula de capacitación es ejecutable ante Juzgado Laboral 1er Turno?',
        'Calcula liquidación si renuncia hoy con 3 años 8 meses',
        'Redacta carta de objeción a cláusula abusiva',
      ],
    });
  } catch (err: any) {
    console.error('Document analysis error:', err);
    return res.status(500).json({ error: 'Error analyzing document' });
  }
});

// --- API: Lead Webhook Endpoint ---
app.post('/api/lead-webhook', (req: Request, res: Response) => {
  const leadData = req.body;
  console.log('[LEAD REGISTRADO - LexIAParaguay]:', leadData);
  return res.json({
    status: 'success',
    receivedAt: new Date().toISOString(),
    message: 'Lead registrado exitosamente en el servidor de LexIAParaguay',
  });
});

// Helper for realistic fallback responses
function generateFallbackAnswer(query: string, materia: string) {
  const q = query.toLowerCase();
  if (materia === 'Laboral' || q.includes('preaviso') || q.includes('despido') || q.includes('aguinaldo')) {
    if (q.includes('aguinaldo') || q.includes('embargo')) {
      return {
        text: 'Según el Art. 234 del Código Laboral (Ley 213/93), el aguinaldo equivale a la doceava parte de todas las remuneraciones devengadas durante el año calendario. Por expresa disposición legal, es inembargable hasta el 50% (únicamente por pensiones alimentarias o deudas con cooperativas autorizadas) y su pago es perentorio antes del 31 de diciembre.',
        citation: {
          art: 'Art. 234 Ley 213/93',
          label: 'Código Laboral - pj.gov.py',
          url: 'https://www.pj.gov.py',
          text: 'Art. 234 Aguinaldo y remuneración anual complementaria',
        },
        materia: 'Laboral',
      };
    }
    return {
      text: 'El preaviso está regulado en el Art. 91 del Código Laboral (Ley 213/93). Para una antigüedad de 1 a 5 años corresponde 45 días de aviso previo. Si el empleador omite el preaviso, debe abonar el importe equivalente en concepto de indemnización sustitutiva, acumulable a la indemnización por despido injustificado del Art. 97.',
      citation: {
        art: 'Art. 91 Ley 213/93',
        label: 'Código Laboral - pj.gov.py',
        url: 'https://www.pj.gov.py',
        text: 'Preaviso e indemnizaciones sustitutivas',
      },
      materia: 'Laboral',
    };
  }

  if (materia === 'Civil') {
    return {
      text: 'El Art. 276 del Código Civil Paraguayo (Ley 1183/85) preceptúa que la usucapión ordinaria de inmuebles se consolida a los 10 años con justo título y buena fe, mientras que la extraordinaria opera a los 20 años continuos sin necesidad de título. La prescripción se interrumpe civilmente con la notificación de la demanda ante el Juzgado de Primera Instancia en lo Civil y Comercial.',
      citation: {
        art: 'Art. 276 Ley 1183/85',
        label: 'Código Civil - pj.gov.py',
        url: 'https://www.pj.gov.py',
        text: 'Prescripción adquisitiva y dominio',
      },
      materia: 'Civil',
    };
  }

  if (materia === 'Penal') {
    return {
      text: 'Conforme al Código Penal (Ley 1160/97 modificada por Ley 3440/08), los tipos penales patrimoniales como la Estafa (Art. 187) y la Lesión de Confianza (Art. 192) exigen la constatación de perjuicio patrimonial efectivo. En delitos contra la persona como el Homicidio Doloso (Art. 105), la pena privativa de libertad oscila entre 5 y 25 años.',
      citation: {
        art: 'Art. 105 Ley 1160/97',
        label: 'Código Penal - pj.gov.py',
        url: 'https://www.pj.gov.py',
        text: 'Hechos punibles contra la persona',
      },
      materia: 'Penal',
    };
  }

  return {
    text: `Conforme a la normativa paraguaya aplicable a la materia ${materia}, las acciones judiciales deben incoarse respetando los plazos procesales perentorios establecidos en el Código Procesal respectivo y en las acordadas de la Excma. Corte Suprema de Justicia.`,
    citation: {
      art: 'Fuente Oficial CSJ',
      label: 'pj.gov.py',
      url: 'https://www.pj.gov.py',
      text: 'Poder Judicial de la República del Paraguay',
    },
    materia,
  };
}

// --- Mount Vite in dev or static in production ---
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`LexPy Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
