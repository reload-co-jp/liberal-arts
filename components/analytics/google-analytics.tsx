import Script from "next/script"
import { site } from "@/lib/site"

/** Google Analytics (gtag.js)。測定 ID は lib/site.ts で管理する。 */
export const GoogleAnalytics = () => {
  const id = site.gaMeasurementId
  if (!id) return null
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${id}');`}
      </Script>
    </>
  )
}
