import { urlFor } from "@/sanity/lib/image"
import { PortableText } from "next-sanity"
import { myPortableTextComponents } from "./portable-components"
import { FaCalendarAlt } from "react-icons/fa"

export interface PostDetail {
  title: string
  cover: any
  content: any
  _createdAt?: string
  _updatedAt: string
}

export function PostDetailInfo({ data }: { data: PostDetail }) {
  const date = new Date(data._updatedAt)
  const formattedDate = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  const coverUrl = data.cover
    ? urlFor(data.cover).width(1200).format('webp').quality(80).url()
    : null

  return (
    <article className="flex flex-col gap-2">
      {coverUrl && (
        <div className="w-full aspect-4/1 relative overflow-hidden">
          <img
            src={coverUrl}
            alt={data.title}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center" draggable="false"
          />
          <div className="bg-black/50 absolute inset-0 pointer-events-none" />
        </div>
      )}

      <div className="p-8 lg:p-16">
        <h1 className="font-bold text-2xl lg:text-3xl">{data.title}</h1>
        <div className="flex items-center gap-2 text-xs text-neutral-400 mt-2 mb-6">
          <FaCalendarAlt />
          <time dateTime={data._updatedAt}>{formattedDate}</time>
        </div>
        <div className="text-sm">
          <PortableText value={data.content} components={myPortableTextComponents} />
        </div>
      </div>
    </article>
  )
}