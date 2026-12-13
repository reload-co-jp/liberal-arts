import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import { GoogleAnalytics } from "@/components/analytics/google-analytics"
import { GlobalStyle } from "@/components/layout/global-style"
import { SiteFooter, SiteHeader } from "@/components/layout/site"
import { site } from "@/lib/site"
import { fontVariables } from "@/lib/style/fonts"

export const metadata: Metadata = {
  metadataBase: new URL(`${site.url}/`),
  title: { default: site.name, template: `%s｜${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, locale: site.locale, type: "website" },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
}

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="ja" className={fontVariables}>
    <body>
      <GlobalStyle />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <GoogleAnalytics />
    </body>
  </html>
)
export default RootLayout
