import { sendToSupabase } from './supabase-webhook';
import { appendToGoogleSheets } from './googlesheets';
import type { FormSubmission } from './formTypes';

export interface SubmissionDeliveryResult {
  supabaseDelivered: boolean;
  sheetsDelivered: boolean;
  success: boolean;
  details: {
    supabaseError?: string;
  };
}

/**
 * Fan out a form submission to every downstream integration.
 * All submissions from roof-kit-for-realtors are marked as realtor referrals.
 * We consider the submission successful as long as at least one integration accepts it.
 */
export async function dispatchFormSubmission(submission: FormSubmission & Record<string, unknown>): Promise<SubmissionDeliveryResult> {
  // Mark all submissions from this site as realtor referrals
  const enrichedSubmission = {
    ...submission,
    isRealtorReferral: true,
  };

  const [supabaseResult, sheetsResult] = await Promise.all([
    sendToSupabase(enrichedSubmission),
    appendToGoogleSheets(enrichedSubmission),
  ]);

  const supabaseDelivered = supabaseResult.ok;
  const sheetsDelivered = sheetsResult;
  const success = supabaseDelivered || sheetsDelivered;

  if (!success) {
    console.error('Form submission fan-out failed for', submission.formType, {
      supabaseError: supabaseResult.ok ? undefined : supabaseResult.error,
      sheetsDelivered,
    });
  }

  return {
    supabaseDelivered,
    sheetsDelivered,
    success,
    details: supabaseResult.ok ? {} : { supabaseError: supabaseResult.error },
  };
}
