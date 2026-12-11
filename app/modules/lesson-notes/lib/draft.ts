import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraftKind = "empty" | "too-long" | "unsaved" | "saved";

export type NoteDraft = {
  kind: NoteDraftKind;
  /** Characters that count against the limit: the server trims before it checks. */
  length: number;
  max: number;
  canSave: boolean;
};

export function describeDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  const body = draft.trim();
  const kind = kindOf(body, savedBody);
  return {
    kind,
    length: body.length,
    max: MAX_NOTE_LENGTH,
    canSave: kind === "unsaved",
  };
}

function kindOf(body: string, savedBody: string | null): NoteDraftKind {
  if (body.length > MAX_NOTE_LENGTH) return "too-long";
  if (savedBody !== null && body === savedBody.trim()) return "saved";
  // The server refuses an empty Note, so clearing one cannot be saved either.
  if (body.length === 0) return "empty";
  return "unsaved";
}
