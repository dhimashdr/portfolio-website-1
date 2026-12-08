import Image from 'next/image';
import Link from 'next/link';
import { urlFor } from '@/sanity/lib/image';
import { PortableText } from 'next-sanity';
import { FaCalendarAlt, FaArrowRight } from 'react-icons/fa';

export interface PostItem {
  cover: any;
  title: string;
  slug: { current: string };
  _createdAt: string;
  content: any;
}

export function PostCards({
  data,
  priority = false,
}: {
  data: PostItem;
  priority?: boolean;
}) {
  const date = new Date(data._createdAt);
  const formattedDate = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  // Ambil blok paragraf/teks pertama saja agar tidak merender gambar di dalam kartu
  const firstTextBlock = Array.isArray(data.content)
    ? data.content.find((block: any) => block?._type === 'block')
    : null;

  return (
    <Link
      href={`/artikel/${data.slug.current}`}
      className="flex flex-col bg-white drop-shadow-black/20 drop-shadow-md rounded-md font-sans-1 group hover:bg-red-700 hover:text-white hover:scale-105 duration-500 transition-all"
    >
      <div className="w-full aspect-5/2 md:aspect-6/4 relative rounded-t-md overflow-clip">
        <Image
          src={
            data.cover
              ? urlFor(data.cover).width(600).format('webp').quality(60).url()
              : '/images/no-image.png'
          }
          alt={data.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          className="object-cover"
          unoptimized
        />
      </div>
      <div className="flex flex-col p-4 md:px-6 gap-2">
        <div className="flex items-center gap-2 text-neutral-600 group-hover:text-white duration-500 transition-all">
          <FaCalendarAlt className="size-3" />
          <p className="font-light text-xs">{formattedDate}</p>
        </div>
        <h1 className="font-bold text-sm lg:text-lg">{data.title}</h1>
        <div className="text-xs flex text-clip h-4 md:h-8 overflow-clip">
          {firstTextBlock && <PortableText value={firstTextBlock} />}
        </div>
        <div className="flex gap-2 items-center ml-auto text-red-600 group-hover:text-white duration-500 transition-all">
          <p className="font-light text-xs">Baca Selengkapnya</p>
          <FaArrowRight className="size-3" />
        </div>
      </div>
    </Link>
  );
}