const encoder = new TextEncoder();

export async function hmac(secret, payload, hash = 'SHA-256') {
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name: 'HMAC', hash}, false, ['sign']);
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
    return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

export function usMobile(value) {
    if (typeof value !== 'string' || !/^[+\d(). -]{10,30}$/.test(value)) return '';
    const digits = value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? '+1' + digits : '';
}

export async function signedConsent(secret, data) {
    const payload = btoa(JSON.stringify(data));
    return payload + '.' + await hmac(secret, payload);
}
