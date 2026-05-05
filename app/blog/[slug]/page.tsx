"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { Calendar, ArrowLeft } from "lucide-react"

interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage?: string
  published: boolean
  createdAt: string
}

export default function BlogPostPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/blog/by-slug/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found")
        return res.json()
      })
      .then((data) => setPost(data.post))
      .catch(() => router.push("/blog"))
      .finally(() => setLoading(false))
  }, [slug, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <p className="text-neutral-400">Chargement...</p>
        </div>
        <Footer />
      </div>
    )
  }

  if (!post) {
    return null
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <article className="max-w-3xl mx-auto px-4 lg:px-8 py-12">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 text-sm font-medium mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au blog
        </Link>

        {post.coverImage && (
          <div className="rounded-2xl overflow-hidden mb-8">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-64 md:h-80 object-cover"
            />
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-neutral-400 mb-4">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(post.createdAt).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
          {post.title}
        </h1>

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-10">
          <div 
            className="prose prose-neutral max-w-none prose-headings:font-bold prose-a:text-brand-800"
            dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, "<br />") }}
          />
        </div>

        <div className="mt-8 pt-8 border-t border-neutral-200">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-brand-800 hover:text-brand-600 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voir tous les articles
          </Link>
        </div>
      </article>

      <Footer />
    </div>
  )
}
