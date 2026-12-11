import { describeDraft, type NoteDraft } from "./lib/draft";

export type { NoteDraft, NoteDraftKind } from "./lib/draft";

/**
 * Where the Student's Note editor stands: whether the draft differs from the
 * saved Note, and whether the server would accept it if they saved now.
 */
export function noteDraft(draft: string, savedBody: string | null): NoteDraft {
  return describeDraft(draft, savedBody);
}
