import { handleDitzz } from './ditzz.js';
import { handleMuslim } from './muslim.js';
import { handleNano } from './nanobanana.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

    try {
        const { message, model, image, sessionId = 'default_session' } = req.body;
        let result;

        if (model === 'NANO BANANA' || model === 'Nano Banana') {
            result = await handleNano(message, image);
        } else if (model === 'MUSLIM AI') {
            const reply = await handleMuslim(message, sessionId);
            result = { reply };
        } else {
            const reply = await handleDitzz(message, sessionId);
            result = { reply };
        }

        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: 'System Error', details: error.message });
    }
          }
