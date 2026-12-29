// A voice call started from the Planning page's box: it begins here, in the
// exploration made for it, and one that ends without a word takes the
// exploration away again.

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { post } from "@/api/client";
import { showsVoice } from "@/lib/voice/call";
import type { VoiceCall } from "@/lib/voice/voice-call";

export function useFirstCall(call: VoiceCall, id: string) {
  const location = useLocation();
  const navigate = useNavigate();
  const [asked] = useState(
    () => (location.state as { talk?: unknown } | null)?.talk === true,
  );
  const here = useRef(true);
  useEffect(() => {
    if (!asked) return;
    here.current = true;
    // The server keeps one somebody said something in.
    const leave = () => {
      // Still on, or saying why it could not be heard: it stays until that
      // is closed.
      if (showsVoice(call.current())) return;
      post<{ removed: boolean }>("/api/kobble/explorations/leave", { id })
        .then(({ removed }) => {
          if (removed && here.current) void navigate("/planning");
        })
        .catch(() => undefined);
    };
    call.start();
    // Asked for once: a reload of this page starts no call by itself.
    const history = window.history.state as object | null;
    window.history.replaceState({ ...history, usr: null }, "");
    const stop = call.subscribe(() => {
      // Looked at a moment later: an effect run twice ends and starts it.
      if (!showsVoice(call.current())) setTimeout(leave);
    });
    return () => {
      here.current = false;
      // The call ends with the page, before this runs.
      setTimeout(stop);
    };
  }, [asked, call, id, navigate]);
}
