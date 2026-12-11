import { describe, it, expect } from "vitest";
import { noteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("noteDraft", () => {
  it("cannot save an empty draft when there is no Note yet", () => {
    expect(noteDraft("", null)).toEqual({
      kind: "empty",
      length: 0,
      max: MAX_NOTE_LENGTH,
      canSave: false,
    });
  });

  it("treats a whitespace-only draft as empty", () => {
    expect(noteDraft("   \n\t ", null)).toMatchObject({
      kind: "empty",
      length: 0,
      canSave: false,
    });
  });

  it("can save a new draft", () => {
    expect(noteDraft("Generics are like function arguments", null)).toEqual({
      kind: "unsaved",
      length: 36,
      max: MAX_NOTE_LENGTH,
      canSave: true,
    });
  });

  it("reports a draft equal to the saved Note as saved", () => {
    expect(noteDraft("my note", "my note")).toMatchObject({
      kind: "saved",
      canSave: false,
    });
  });

  it("ignores surrounding whitespace when comparing with the saved Note", () => {
    expect(noteDraft("  my note \n", "my note")).toMatchObject({
      kind: "saved",
      length: 7,
    });
  });

  it("trims the saved Note too, in case it was stored with whitespace", () => {
    expect(noteDraft("my note", "  my note\n")).toMatchObject({
      kind: "saved",
      canSave: false,
    });
  });

  it("can save an edit to the saved Note", () => {
    expect(noteDraft("my note, edited", "my note")).toMatchObject({
      kind: "unsaved",
      canSave: true,
    });
  });

  it("cannot save a cleared Note, because the server refuses an empty one", () => {
    expect(noteDraft("", "my note")).toMatchObject({
      kind: "empty",
      canSave: false,
    });
  });

  it("accepts a draft of exactly the limit", () => {
    expect(noteDraft("a".repeat(MAX_NOTE_LENGTH), null)).toMatchObject({
      kind: "unsaved",
      length: MAX_NOTE_LENGTH,
      canSave: true,
    });
  });

  it("refuses a draft one character over the limit", () => {
    expect(noteDraft("a".repeat(MAX_NOTE_LENGTH + 1), null)).toMatchObject({
      kind: "too-long",
      length: MAX_NOTE_LENGTH + 1,
      canSave: false,
    });
  });

  it("counts the limit after trimming, as the server does", () => {
    expect(noteDraft(`  ${"a".repeat(MAX_NOTE_LENGTH)}  `, null)).toMatchObject(
      { kind: "unsaved", length: MAX_NOTE_LENGTH }
    );
  });
});
