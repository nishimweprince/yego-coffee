/**
 * What an account Server Action returns (plan.md §11.7).
 *
 * Lives outside `actions.ts` because a "use server" module may only
 * export async functions, and the client needs `SESSION_ENDED` to know
 * when to offer "Sign in again" instead of a plain error.
 */
export type ActionResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      fieldErrors?: Record<string, string>;
      /** The session is over; the page should offer sign-in, not a retry. */
      signedOut?: true;
    };

export const SESSION_ENDED = "Your session has ended.";

export const SIGNED_OUT: ActionResult = {
  ok: false,
  message: SESSION_ENDED,
  signedOut: true,
};
