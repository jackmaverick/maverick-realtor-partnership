/**
 * Supabase Edge Function webhook client
 * Replaces N8N for website form processing
 */

const WEBHOOK_URL = 'https://biewckagexvxrehccaoo.supabase.co/functions/v1/website-lead';

type ForwardResult = { ok: true } | { ok: false; error: string };

export async function sendToSupabase(payload: Record<string, unknown>): Promise<ForwardResult> {
  console.log('[supabase-webhook] sendToSupabase called');
  console.log('[supabase-webhook] Form type:', payload.formType);

  try {
    console.log('[supabase-webhook] Making fetch request to edge function...');
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    console.log('[supabase-webhook] Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      const error = `Supabase webhook error: ${response.status} ${errorText}`;
      console.error('[supabase-webhook]', error);
      return { ok: false, error };
    }

    const result = await response.json();
    console.log('[supabase-webhook] Webhook call successful:', result.action || 'processed');
    return { ok: true };
  } catch (error) {
    console.error('[supabase-webhook] Failed to reach Supabase edge function:', error);
    return { ok: false, error: error instanceof Error ? error.message : 'Unknown webhook error' };
  }
}
