import fetch from 'node-fetch';
import FormData from 'form-data';
import crypto from 'crypto';

export async function handleNano(text, imageBase64) {
    if (!imageBase64) return { reply: "Gunakan dengan upload gambar dan isi prompt!" };

    try {
        // Create Temp Mail
        const tempRes = await fetch('https://api.nekolabs.web.id/tools/tempmail/v1/create');
        const tempData = await tempRes.json();
        const { email, sessionId } = tempData.result;

        // Sign Up
        const password = 'Pass' + crypto.randomBytes(4).toString('hex') + '!';
        await fetch('https://nano-banana-pro.co/api/auth/sign-up/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' },
            body: JSON.stringify({ email, password, name: 'WebUser' })
        });

        // Polling Verify Link
        let verifyLink = null;
        for (let i = 0; i < 15; i++) {
            await new Promise(r => setTimeout(r, 2500));
            const inbox = await (await fetch(`https://api.nekolabs.web.id/tools/tempmail/v1/inbox?id=${sessionId}`)).json();
            if (inbox.result?.emails?.length) {
                const body = inbox.result.emails[0].html || '';
                const match = body.match(/https:\/\/nano-banana-pro\.co\/api\/auth\/verify-email\?token=[^\s"]+/);
                if (match) { verifyLink = match[0]; break; }
            }
        }

        if (!verifyLink) return { reply: "Timeout verifikasi email." };

        // Get Cookie
        const verifyRes = await fetch(verifyLink, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'manual' });
        const cookie = verifyRes.headers.get('set-cookie');

        // Convert Base64 to Buffer for Upload
        const buffer = Buffer.from(imageBase64.split(',')[1], 'base64');
        const form = new FormData();
        form.append('files', buffer, { filename: 'image.jpg', contentType: 'image/jpeg' });

        const upRes = await fetch('https://nano-banana-pro.co/api/storage/upload-image', {
            method: 'POST',
            headers: { 'Cookie': cookie, ...form.getHeaders() },
            body: form
        });
        const upJson = await upRes.json();
        const uploadedUrl = upJson?.data?.urls?.[0];

        // Generate Task
        const genRes = await fetch('https://nano-banana-pro.co/api/ai/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
            body: JSON.stringify({
                mediaType: 'image', scene: 'image-to-image', provider: 'kie',
                model: 'nano-banana', prompt: text, options: { image_input: [uploadedUrl] }
            })
        });
        const genJson = await genRes.json();
        const taskId = genJson?.data?.id;

        // Final Polling for Image URL
        for (let i = 0; i < 30; i++) {
            await new Promise(r => setTimeout(r, 3000));
            const qRes = await fetch('https://nano-banana-pro.co/api/ai/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
                body: JSON.stringify({ taskId })
            });
            const qJson = await qRes.json();
            const taskStr = qJson?.data?.taskResult;
            if (taskStr) {
                const task = JSON.parse(taskStr);
                if (task.state === 'success') {
                    const final = JSON.parse(task.resultJson);
                    return { type: 'image', url: final.resultUrls[0], reply: `Hasil Nano Banana Pro: ${text}` };
                }
            }
        }
        return { reply: "Proses terlalu lama, coba lagi." };
    } catch (e) {
        return { reply: "Error: " + e.message };
    }
}
