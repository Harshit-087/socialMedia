"use client"

import { MoveLeft } from "lucide-react"
import Image from "next/image"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { commentQuery } from "@/app/api/commentQuery"
import CommentText from "./comment"
import { motion } from "framer-motion"
import { useUser } from "@/hooks/userhook"
import Comments from "./comments"
import { ApiError } from "../auth/loginCard"
import { AxiosResponse } from "axios"
import { PostType } from "./card"
import { PostSkeleton } from "../skeleton/postSkeleton"

interface props {
  close: () => void
  data: PostType
}

type CommentVariables = {
  value: string
  userId: string
  data: string
  token: string
}

type CommentResponse = {
  response?: {
    data?: {
      msg?: string
      data?: {
        userId: string
        postId: string
        Data: string
        parentId: string | null
      }
    }
    status: string
  }
}

export default function CommentPanel({ close, data }: props) {
  const { userId, token } = useUser()
  const queryClient = useQueryClient()
  const postUrl = data?.media[0]?.url

  // fetching all comments on post
  const { data: comments, isLoading, error } = useQuery({
    queryKey: ["comments", postUrl, token],
    queryFn: async () => {
      const res = await commentQuery.fetchingComment(postUrl, token)
      return res.data.data
    },
  })

  // creating comments on post
  const commentMutation = useMutation<
    AxiosResponse<CommentResponse>,
    ApiError,
    CommentVariables
  >({
    mutationFn: async ({ value, userId, data, token }) => {
      return await commentQuery.createComment(value, userId, data, token)
    },
    onSuccess: () => {
      // prefix match -> refreshes ["comments", url, token]
      queryClient.invalidateQueries({ queryKey: ["comments"] })
    },
    onError: (err) => {
      console.log("error in creating comment ", err)
    },
  })

  const handleComment = (value: string) => {
    commentMutation.mutate({ value, userId, data: postUrl, token })
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex h-dvh w-screen flex-col bg-zinc-950 text-white"
    >
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-zinc-950/80 px-4 backdrop-blur">
        <button
          onClick={close}
          aria-label="Close comments"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 active:scale-95"
        >
          <MoveLeft size={18} />
        </button>
        <h1 className="text-sm font-semibold tracking-wide">Bezal</h1>
        <div className="w-9" />
      </header>

      {/* Body: stacked on mobile, split on desktop */}
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
        {/* Left: post */}
        <section className="flex shrink-0 flex-col items-center gap-5 px-4 py-6 md:w-[55%] md:overflow-y-auto md:px-10">
          <div className="relative aspect-[3/4] w-48 overflow-hidden rounded-2xl shadow-2xl shadow-blue-500/10 ring-1 ring-white/10 md:w-80">
            <Image
              src={postUrl}
              alt={data?.caption || "Post"}
              fill
              className="object-cover"
            />
          </div>

          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold uppercase">
                {data?.userId?.username?.[0] || "?"}
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  {data?.userId?.username}
                </p>
                <p className="text-xs text-zinc-500">Author</p>
              </div>
            </div>
            {data?.caption && (
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {data.caption}
              </p>
            )}
          </div>
        </section>

        {/* Right: comments */}
        <section className="flex min-h-[60vh] flex-1 flex-col border-t border-white/10 bg-zinc-900/60 md:min-h-0 md:border-l md:border-t-0">
          <div className="flex shrink-0 items-center justify-between px-4 py-3 md:px-5">
            <h2 className="text-sm font-semibold">Comments</h2>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-zinc-300">
              {comments?.length ?? 0}
            </span>
          </div>

          <div className="flex-1 px-4 pb-4 md:overflow-y-auto md:px-5">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <PostSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="mt-10 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-300">
                Something went wrong while loading comments.
              </div>
            ) : (
              <Comments comments={comments ?? []} />
            )}
          </div>

          <CommentText handle={handleComment} />
        </section>
      </main>
    </motion.div>
  )
}