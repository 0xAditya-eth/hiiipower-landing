"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import type { WrappedResult } from "@/lib/data-wrapped";
import {
  copyLink,
  postToThreads,
  postToX,
  shareStoryCard,
  shareToInstagram,
} from "@/components/data-wrapped/share";

export function ShareButtons({
  handle,
  result,
  path,
}: {
  handle: string;
  result: WrappedResult;
  path: string;
}) {
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const flash = (text: string) => {
    setNote(text);
    setTimeout(() => setNote(null), 2500);
  };

  const onStory = async () => {
    setBusy(true);
    try {
      const outcome = await shareStoryCard(handle, result, path);
      if (outcome === "downloaded") flash("Card saved. Add it to your story.");
    } finally {
      setBusy(false);
    }
  };

  const onInstagram = async () => {
    setBusy(true);
    try {
      const outcome = await shareToInstagram(handle, result, path);
      if (outcome === "shared") flash("Link copied for a link sticker.");
      if (outcome === "downloaded")
        flash("Card saved and link copied. Post it to your Instagram story from your phone.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-2.5">
      <Button size="md" onClick={onStory} disabled={busy}>
        {busy ? "Making your card..." : "Share to story"}
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" onClick={onInstagram} disabled={busy}>
          Instagram
        </Button>
        <Button variant="secondary" size="sm" onClick={() => postToX(result, path)}>
          Post on X
        </Button>
        <Button variant="secondary" size="sm" onClick={() => postToThreads(result, path)}>
          Threads
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => flash((await copyLink(path)) ? "Link copied." : "Couldn't copy.")}
        >
          Copy link
        </Button>
      </div>
      <p className="min-h-4 text-center text-xs text-white/50" aria-live="polite">
        {note ?? ""}
      </p>
    </div>
  );
}
