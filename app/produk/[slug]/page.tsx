import { client } from "@/sanity/lib/client"
import ProductDetailInfo from "../components/product-detail"
import { Metadata, ResolvingMetadata } from "next"
import { urlFor } from "@/sanity/lib/image"
import { cache } from "react"

interface ProductDetail {
  title: string
  cover: any
  productImages: Array<any>
  description: any
  slug: { current: string }
}

const getProductDetail = cache(async (slug: string) => {
  const query = `*[_type == "products" && slug.current == $slug][0]{
    title,
    cover,
    "productImages": coalesce(productImages, []),
    description,
    slug
  }`
  const data = await client.fetch(query, { slug }, { next: { tags: ['katalog-produk'] } })

  return data as ProductDetail | null
})

function extractTextFromBlocks(blocks: any): string {
  if (!blocks) return "Beli produk kerajinan tembaga terbaik dari Copper Craftie."
  if (typeof blocks === 'string') return blocks.substring(0, 160)

  if (Array.isArray(blocks)) {
    return blocks
      .map((block) => block.children?.map((child: any) => child.text).join(''))
      .filter(Boolean)
      .join(' ')
      .substring(0, 160)
  }

  return "Beli produk kerajinan tembaga terbaik dari Copper Craftie."
}

// Samakan parameter transformasi dengan ProductDetailInfo dan sitemap.ts
const getStandardProductImageUrl = (source: any) =>
  urlFor(source)
    .width(800)
    .height(800)
    .fit('crop')
    .format('webp')
    .quality(80)
    .url()

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductDetail(slug)

  const siteName = 'Copper Craftie'
  const baseUrl = 'https://coppercraftie.com'
  const url = `${baseUrl}/produk/${slug}`

  if (!product) {
    return {
      title: `Produk Tidak Ditemukan | ${siteName}`,
      description: `Produk yang Anda cari tidak tersedia di ${siteName}.`,
    }
  }

  const plainDescription = extractTextFromBlocks(product.description)

  const coverImageUrl = product.cover
    ? urlFor(product.cover).width(1200).height(630).fit('crop').format('webp').quality(80).url()
    : `${baseUrl}/og-image.jpg`

  return {
    title: `${product.title} | ${siteName}`,
    description: plainDescription,
    openGraph: {
      title: `${product.title} | ${siteName}`,
      description: plainDescription,
      url,
      siteName,
      images: [
        {
          url: coverImageUrl,
          width: 1200,
          height: 630,
          alt: product.title,
        },
      ],
      locale: 'id_ID',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} | ${siteName}`,
      description: plainDescription,
      images: [coverImageUrl],
    },
    alternates: {
      canonical: url,
    },
  }
}

export default async function DetailProduct({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const data = await getProductDetail(slug)

  if (!data) {
    return <div className="p-8 lg:p-16 text-center">Produk tidak ditemukan.</div>
  }

  // Daftarkan seluruh foto produk (cover + galeri) ke JSON-LD
  const allProductImages = [data.cover, ...(data.productImages || [])]
    .filter((img) => img?.asset)
    .map(getStandardProductImageUrl)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: data.title,
    image: allProductImages,
    description: extractTextFromBlocks(data.description),
    brand: {
      '@type': 'Brand',
      name: 'Copper Craftie',
    },
  }

  return (
    <div className="p-8 lg:p-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailInfo data={data} />
    </div>
  )
}