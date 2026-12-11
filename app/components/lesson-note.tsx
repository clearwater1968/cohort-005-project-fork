import { useState } from "react";
import { useFetcher } from "react-router";
import { Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import { noteDraft, type NoteDraft } from "~/modules/lesson-notes";

/**
 * The Student's private Note on the lesson. Laid out like the Questions &
 * Discussion card below it, so the two read as one set of lesson tools.
 * Give it a `key` per lesson: the draft is local state.
 */
export function LessonNote({
  note,
}: {
  note: { body: string; updatedAt: string } | null;
}) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [body, setBody] = useState(note?.body ?? "");
  const isSaving = fetcher.state !== "idle";
  const error = isSaving ? undefined : fetcher.data?.error;
  const draft = noteDraft(body, note?.body ?? null);

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <LessonNoteHeader />

        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={5}
            placeholder="Write down what you want to remember from this lesson..."
            aria-label="Your notes"
            className="min-h-32 resize-y"
          />

          <div className="flex items-center gap-3">
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || !draft.canSave}
            >
              {isSaving ? "Saving..." : "Save note"}
            </Button>
            <NoteStatus draft={draft} note={note} error={error} />
            <span
              className={cn(
                "ml-auto text-xs",
                draft.kind === "too-long"
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}
            >
              {draft.length} / {draft.max}
            </span>
          </div>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function NoteStatus({
  draft,
  note,
  error,
}: {
  draft: NoteDraft;
  note: { updatedAt: string } | null;
  error: string | undefined;
}) {
  if (error) {
    return <span className="text-xs text-destructive">{error}</span>;
  }
  // The Save button is disabled for these drafts, so the server's own
  // message can never arrive: say here why the Student cannot save.
  if (draft.kind === "too-long") {
    return (
      <span className="text-xs text-destructive">
        Note must be {draft.max} characters or fewer
      </span>
    );
  }
  if (draft.kind === "empty" && note) {
    return (
      <span className="text-xs text-destructive">
        Write something before saving your note
      </span>
    );
  }
  if (draft.kind === "unsaved") {
    return (
      <span className="text-xs text-muted-foreground">Unsaved changes</span>
    );
  }
  if (draft.kind === "saved" && note) {
    return (
      <span suppressHydrationWarning className="text-xs text-muted-foreground">
        Saved · edited {formatRelativeTime(note.updatedAt)}
      </span>
    );
  }
  return null;
}

function LessonNoteHeader() {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <NotebookPen className="size-5 text-primary" />
        <h2 className="text-xl font-semibold">Your notes</h2>
      </div>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="size-3.5" />
        Only you can see these
      </span>
    </div>
  );
}
