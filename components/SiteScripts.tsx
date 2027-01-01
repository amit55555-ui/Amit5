'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { GA_ID, FB_PIXEL_ID, GTM_ID } from '@/lib/integrations';
import { getConsent, CONSENT_EVENT } from '@/lib/consent';

// Loads Google Tag Manager, GA4 and the Meta Pixel — but ONLY after the visitor
// accepts cookies (privacy-compliant). Each still requires its ID to be set in
// lib/integrations.ts. They set cookies and track every (consenting) visitor.
export default function SiteScripts() {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const check = () => setOk(getConsent() === 'accepted');
    check();
    const onConsent = (e: Event) => setOk((e as CustomEvent).detail === 'accepted');
    window.addEventListener(CONSENT_EVENT, onConsent);
    window.addEventListener('storage', check);
    return () => {
      window.removeEventListener(CONSENT_EVENT, onConsent);
      window.removeEventListener('storage', check);
    };
  }, []);

  if (!ok) return null;

  return (
    <>
      {GTM_ID && (
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;
            j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');
          `}
        </Script>
      )}

      {GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
        </>
      )}

      {FB_PIXEL_ID && (
        <Script id="fb-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${FB_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
    </>
  );
}
