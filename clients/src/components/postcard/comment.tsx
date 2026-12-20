"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useUser } from "@/hooks/userhook";
import { Send } from "lucide-react";

type HandleProps = {
  handle: (value: string) => void;
};

export default function CommentText({ handle }: HandleProps) {
  const [commentValue, setCommentValue] = useState<string>("");
  const { profileImage, username } = useUser();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const resize = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`; // max ~5 lines
  };

  const submit = () => {
    const value = commentValue.trim();
    if (!value) return;
    handle(value);
    setCommentValue("");
    if (inputRef.current) inputRef.current.style.height = "auto";
  };

  const handleSubmitText = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submit();
  };

  // Enter = send, Shift+Enter = new line
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = commentValue.trim().length > 0;

  return (
    <div className="sticky bottom-0 shrink-0 border-t border-white/10 bg-zinc-900/90 p-3 backdrop-blur-md md:px-5">
      <form onSubmit={handleSubmitText} className="flex items-end gap-3">
        {/* Avatar */}
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-white/15">
          <Image
            src={profileImage || "/default-avatar.png"}
            alt={username || "User"}
            fill
            className="object-cover"
          />
        </div>

        {/* Input */}
        <textarea
          ref={inputRef}
          id="comment"
          name="comment"
          rows={1}
          value={commentValue}
          onChange={(e) => {
            setCommentValue(e.target.value);
            resize(e.target);
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Comment as ${username || "Anonymous"}...`}
          className="max-h-[120px] min-h-[40px] flex-1 resize-none rounded-2xl border border-white/10 bg-zinc-800/80 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 transition focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />

        {/* Send */}
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send comment"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4 text-white" />
        </button>
      </form>
    </div>
  );
}