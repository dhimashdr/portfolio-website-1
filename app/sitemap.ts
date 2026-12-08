import { MetadataRoute } from 'next'
import { client } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'

// Escape karakter '&' agar valid di dalam tag XML <image:loc>
const escapeXml = (url: string) => url.replace(/&/g, '&amp;')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://coppercraftie.com'

  const postsQuery = `*[_type == "posts" && defined(slug.current)]{
    "slug": slug.current,
    _updatedAt,
    cover,
    "contentImages": content[_type == "image" && defined(asset)]
  }`

  const productsQuery = `*[_type == "products" && defined(slug.current)]{
    "slug": slug.current,
    _updatedAt,
    cover,
    productImages
  }`

  const [posts, products] = await Promise.all([
    client.fetch(postsQuery, {}, { next: { tags: ['artikel'] } }),
    client.fetch(productsQuery, {}, { next: { tags: ['katalog-produk'] } }),
  ])

  const productRoutes: MetadataRoute.Sitemap = products.map((product: any) => {
    const rawImages = [product.cover, ...(product.productImages || [])].filter(
      (img) => img?.asset
    )

    const imageUrls = Array.from(
      new Set(
        rawImages.map((img) =>
          escapeXml(
            urlFor(img)
              .width(800)
              .height(800)
              .fit('crop')
              .format('webp')
              .quality(80)
              .url()
          )
        )
      )
    )

    return {
      url: encodeURI(`${baseUrl}/produk/${product.slug}`),
      lastModified: product._updatedAt,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: imageUrls,
    }
  })

  const postRoutes: MetadataRoute.Sitemap = posts.map((post: any) => {
    const coverUrl = post.cover?.asset
      ? [escapeXml(urlFor(post.cover).width(1200).format('webp').quality(80).url())]
      : []

    const inlineUrls = (post.contentImages || []).map((img: any) =>
      escapeXml(urlFor(img).width(1000).format('webp').quality(80).url())
    )

    return {
      url: encodeURI(`${baseUrl}/artikel/${post.slug}`),
      lastModified: post._updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
      images: Array.from(new Set([...coverUrl, ...inlineUrls])),
    }
  })

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/produk`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/artikel`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/galeri`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/cara-pesan`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.8 },
    { url: `${baseUrl}/kontak`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.8 },
  ]

  return [...staticRoutes, ...productRoutes, ...postRoutes]
}