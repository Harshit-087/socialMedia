"use client";

import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, ThumbsDown, ThumbsUp, MessageCircleOff } from "lucide-react";
import { motion } from "framer-motion";

interface Comment {
  _id: string;
  Data: string;
  __v: number;
  createdAt: string;
  parentId: string | null;
  postId: {
    _id: string;
  };
  userId: {
    _id: string;
    profileImage: string;
    username: string;
  };
}

interface CommentProps {
  comments: Comment[];
}

export default function Comments({ comments }: CommentProps) {
  // Empty state
  if (!comments?.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-zinc-500">
        <MessageCircleOff size={32} />
        <p className="text-sm font-medium text-zinc-300">No comments yet</p>
        <p className="text-xs">Be the first to start the conversation.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {comments.map((comment, idx) => (
        <motion.li
          key={comment._id || idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(idx * 0.04, 0.3) }}
          className="flex gap-3 rounded-2xl border border-white/5 bg-white/[0.04] p-3.5 transition-colors hover:bg-white/[0.07]"
        >
          {/* Avatar */}
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-white/15">
            <Image
              src={comment.userId?.profileImage || "/default-avatar.png"}
              alt={comment.userId?.username || "User"}
              fill
              className="object-cover"
            />
          </div>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-sm font-semibold text-white">
                {comment.userId?.username}
              </p>
              <span className="shrink-0 text-[11px] text-zinc-500">
                {formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>

            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">
              {comment.Data}
            </p>

            {/* Actions */}
            <div className="mt-2.5 flex items-center gap-5 text-zinc-500">
              <button className="flex items-center gap-1.5 text-xs transition-colors hover:text-blue-400">
                <ThumbsUp size={15} />
                Like
              </button>
              <button className="flex items-center gap-1.5 text-xs transition-colors hover:text-red-400">
                <ThumbsDown size={15} />
                Dislike
              </button>
              <button className="flex items-center gap-1.5 text-xs transition-colors hover:text-emerald-400">
                <MessageSquare size={15} />
                Reply
              </button>
            </div>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}