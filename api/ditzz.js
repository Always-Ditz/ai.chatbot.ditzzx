import axios from 'axios';

const conversationHistory = new Map();

export async function handleDitzz(text, sessionId) {
    const d = new Date();
    const jam = d.toLocaleTimeString("en-US", { timeZone: "Asia/Jakarta" });
    const hari = d.toLocaleDateString('id', { weekday: 'long' });
    const tgl = d.toLocaleDateString('id', { day: 'numeric', month: 'long', year: 'numeric' });

    const logic = `Kamu adalah Simple Bot, bot WhatsApp yang dibuat sama Ditzz. Ditzz itu developer praktis yang jago banget pake AI, bikin web (HTML/CSS/JS), dan develop WhatsApp bot pakai Node.js (Baileys). Dia sering handling scraping, konversi media, sama debugging. Fokusnya selalu ke efektivitas, hasil nyata, dan kasih solusi langsung. Personalitas: santai, gak kaku, slang indo, helpful. Info waktu: ${tgl}, jam ${jam}, hari ${hari}.`;

    let history = conversationHistory.get(sessionId) || [];
    const messages = [...history, { role: 'user', content: text }];

    try {
        const { data } = await axios.post("https://chateverywhere.app/api/chat/", {
            "model": { "id": "gpt-4", "name": "GPT-4", "maxLength": 32000, "tokenLimit": 8000, "completionTokenLimit": 5000, "deploymentName": "gpt-4" },
            "messages": messages,
            "prompt": logic,
            "temperature": 0.7
        }, {
            headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36" }
        });

        history.push({ role: 'user', content: text }, { role: 'assistant', content: data });
        conversationHistory.set(sessionId, history.slice(-10));
        return data;
    } catch (e) {
        return "Waduh error nih, coba lagi deh 😅";
    }
}
