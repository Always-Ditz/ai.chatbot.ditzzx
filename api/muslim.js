import fetch from 'node-fetch';

const conversationHistory = new Map();

export async function handleMuslim(message, sessionId) {
    let history = conversationHistory.get(sessionId) || [];
    const messages = [...history, { role: 'user', content: message }];
    
    try {
        const response = await fetch('https://chatilmv2-ehfaf4dxccg4dde2.eastus2-01.azurewebsites.net/api/v1/context-in-usage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' },
            body: JSON.stringify({ messages, referrer: 'ChatILM', stream: true })
        });

        const text = await response.text();
        const lines = text.split('\n').filter(line => line.trim());
        let fullReply = '';

        for (const line of lines) {
            try {
                const json = JSON.parse(line);
                if (json.choices?.[0]?.delta?.content) fullReply += json.choices[0].delta.content;
            } catch (e) { continue; }
        }

        if (!fullReply) return "Maaf, AI Muslim tidak merespon.";
        
        history.push({ role: 'user', content: message }, { role: 'assistant', content: fullReply });
        conversationHistory.set(sessionId, history.slice(-10));
        return fullReply;
    } catch (e) {
        return "Error pada AI Muslim: " + e.message;
    }
}
