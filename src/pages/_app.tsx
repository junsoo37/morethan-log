import { AppPropsWithLayout } from "../types"
// Pretendard split into unicode-range chunks, so a page downloads only the
// glyphs it uses instead of every weight of the full Hangul set.
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import { Hydrate, QueryClientProvider } from "@tanstack/react-query"
import { RootLayout } from "src/layouts"
import { queryClient } from "src/libs/react-query"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

function App({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout || ((page) => page)

  return (
    <QueryClientProvider client={queryClient}>
      <Hydrate state={pageProps.dehydratedState}>
        <RootLayout>{getLayout(<Component {...pageProps} />)}</RootLayout>
      </Hydrate>
      <Analytics />
      <SpeedInsights />
    </QueryClientProvider>
  )
}

export default App
