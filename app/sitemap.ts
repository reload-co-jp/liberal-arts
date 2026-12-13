import type { MetadataRoute } from "next"
import { getAll, getTaxonomy, hrefOf } from "@/lib/content/repository"
import { CONTENT_TYPES } from "@/lib/content/schema"
import { absoluteUrl } from "@/lib/site"

export const dynamic = "force-static"

const sitemap = (): MetadataRoute.Sitemap => {
  const staticPaths = [
    "/",
    "/disciplines/",
    "/lectures/",
    "/dictionary/",
    "/exercises/",
    "/courses/",
    "/topics/",
    "/abilities/",
    "/resources/",
    "/introduction/",
    "/about/",
  ]
  const entries = CONTENT_TYPES.filter((t) => t !== "resource").flatMap((t) =>
    getAll(t).map((e) => ({
      url: absoluteUrl(hrefOf(e)),
      lastModified: "updatedAt" in e.data ? e.data.updatedAt : undefined,
    }))
  )
  return [
    ...staticPaths.map((p) => ({ url: absoluteUrl(p) })),
    ...getTaxonomy().abilities.map((a) => ({
      url: absoluteUrl(`/abilities/${a.id}/`),
    })),
    ...entries,
  ]
}
export default sitemap
