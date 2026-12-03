import {signedConsent, usMobile} from '../_sms.js';

export async function onRequestPost({request, env}) {
    if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, {status: 403});
    if (!env.SMS_CONSENT_SIGNING_SECRET || env.SMS_CONSENT_SIGNING_SECRET.length < 32) return new Response(null, {status: 503});

    let form;
    try {
        const body = await request.text();
        if (body.length > 512) return new Response(null, {status: 400});
        form = JSON.parse(body);
    } catch {
        return new Response(null, {status: 400});
    }

    const phone = usMobile(form?.phone);
    if (!phone || typeof form.alerts !== 'boolean' || typeof form.updates !== 'boolean' ||
        (!form.alerts && !form.updates) || !['en', 'ko'].includes(form.language)) {
        return new Response(null, {status: 400});
    }

    const proof = await signedConsent(env.SMS_CONSENT_SIGNING_SECRET, {
        kind: 'consent', phone, alerts: form.alerts, updates: form.updates,
        language: form.language, policy: '2026-12-02-v1',
        time: Date.now(), id: crypto.randomUUID()
    });
    return Response.json({proof}, {headers: {'Cache-Control': 'no-store'}});
}
