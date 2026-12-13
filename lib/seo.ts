import type { Metadata } from "next"
import { absoluteUrl, site } from "./site"

/** 各ページの title・description・canonical・OGP をまとめて生成する */
export const pageMetadata = ({
  title,
  description,
  path,
  type = "website",
  modifiedTime,
  publishedTime,
}: {
  title: string
  description: string
  /** basePath を含まないサイト内パス */
  path: string
  type?: "website" | "article"
  modifiedTime?: string
  publishedTime?: string
}): Metadata => ({
  title,
  description,
  alternates: { canonical: absoluteUrl(path) },
  openGraph: {
    title: `${title}｜${site.name}`,
    description,
    url: absoluteUrl(path),
    siteName: site.name,
    locale: site.locale,
    type,
    ...(type === "article" ? { modifiedTime, publishedTime } : {}),
  },
  twitter: { card: "summary", title: `${title}｜${site.name}`, description },
})
