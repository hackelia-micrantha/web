import { Container } from "@micrantha/phyllotaxis"
import type {
  HeadersFunction,
  LinksFunction,
  MetaFunction,
  LoaderFunctionArgs,
} from "@remix-run/node"
import {
  isRouteErrorResponse,
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useMatches,
  useRouteError,
  useRouteLoaderData,
} from "@remix-run/react"

import { Navigation, Footer } from "./components"
import {
  PRIVATE_NO_STORE_CACHE_CONTROL,
  getRequestCacheControl,
} from "./services/cache-policy.server"
import {
  CSP_NONCE_HEADER,
  buildDocumentSecurityHeaders,
} from "./services/document-security.server"
import { buildSiteMeta } from "./utils/seo"

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: "/tailwind.css" },
  { rel: "stylesheet", href: "/accessibility.css" },
  { rel: "shortcut icon", href: "/icon/favicon.ico" },
  { rel: "manifest", href: "/icon/site.webmanifest" },
  {
    rel: "apple-touch-icon",
    sizes: "180x180",
    href: "/icon/apple-touch-icon.png",
  },
  {
    rel: "icon",
    type: "image/png",
    sizes: "32x32",
    href: "/icon/favicon-32x32.png",
  },
  {
    rel: "icon",
    type: "image/png",
    sizes: "16x16",
    href: "/icon/favicon-16x16.png",
  },
]

export const meta: MetaFunction = () => buildSiteMeta()

export const headers: HeadersFunction = ({ errorHeaders, loaderHeaders }) => {
  const cacheControl = errorHeaders
    ? (errorHeaders.get("Cache-Control") ?? PRIVATE_NO_STORE_CACHE_CONTROL)
    : (loaderHeaders.get("Cache-Control") ?? PRIVATE_NO_STORE_CACHE_CONTROL)
  const nonce = loaderHeaders.get(CSP_NONCE_HEADER)
  const isDev =
    typeof process !== "undefined"
      ? process.env.NODE_ENV === "development"
      : false

  return {
    ...buildDocumentSecurityHeaders({
      nonce,
      isDevelopment: isDev,
    }),
    "Cache-Control": cacheControl,
  }
}

type State = { nonce: string }

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const cacheControl = getRequestCacheControl(request)
  const nonce = globalThis.crypto.randomUUID()

  return new Response(JSON.stringify({ nonce }), {
    headers: {
      "Cache-Control": cacheControl,
      "Content-Type": "application/json; charset=utf-8",
      [CSP_NONCE_HEADER]: nonce,
    },
  })
}

export default function App() {
  const isDev =
    typeof process !== "undefined"
      ? process.env.NODE_ENV === "development"
      : false

  const state = useLoaderData() as State | null
  const matches = useMatches()
  const routeStructuredData = matches.flatMap((match) => {
    const candidate = (match.handle as { structuredData?: unknown } | undefined)
      ?.structuredData
    const resolvedCandidate =
      typeof candidate === "function"
        ? (candidate as (data: unknown) => unknown)(match.data)
        : candidate

    return resolvedCandidate ? [resolvedCandidate] : []
  })
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Micrantha Software",
      url: "https://micrantha.com",
      logo: "https://micrantha.com/img/logo.png",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Micrantha Software",
      url: "https://micrantha.com",
    },
    ...routeStructuredData,
  ]

  return (
    <html
      lang="en"
      data-phyllotaxis-scheme={
        typeof document === "undefined"
          ? undefined
          : document.documentElement.dataset.phyllotaxisScheme
      }
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        {state?.nonce ? (
          <script nonce={state.nonce} src="/color-scheme.js" />
        ) : null}
        <Links />
        <script
          nonce={state?.nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <Navigation />
        <Container
          as="main"
          maxWidth="wide"
          gutter="page"
          id="content"
          tabIndex={-1}
          className="body max-w-6xl py-8 max-md:wrap-anywhere sm:px-6 lg:px-8"
        >
          <Outlet />
        </Container>
        <Footer />
        <script nonce={state?.nonce} src="/navigation.js" defer />
        <ScrollRestoration nonce={state?.nonce} />
        <Scripts nonce={state?.nonce} />
        {isDev ? <LiveReload nonce={state?.nonce} /> : null}
      </body>
    </html>
  )
}

export function ErrorBoundary() {
  const error = useRouteError()
  const state = useRouteLoaderData("root") as State | undefined
  const status = isRouteErrorResponse(error) ? error.status : 500
  const title =
    status === 404
      ? "Not Found"
      : status === 405
        ? "Method Not Allowed"
        : status >= 500
          ? "Unexpected Server Error"
          : "Request Error"
  const message =
    status === 404
      ? "The requested page could not be found."
      : status === 405
        ? "The requested method is not supported for this page."
        : status >= 500
          ? "The request could not be completed. Please try again later."
          : "The request could not be completed."

  return (
    <html
      lang="en"
      data-phyllotaxis-scheme={
        typeof document === "undefined"
          ? undefined
          : document.documentElement.dataset.phyllotaxisScheme
      }
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{`${status} ${title} | Micrantha Software`}</title>
        {state?.nonce ? (
          <script nonce={state.nonce} src="/color-scheme.js" />
        ) : null}
        <Links />
        {state?.nonce ? (
          <script
            nonce={state.nonce}
            type="application/json"
            dangerouslySetInnerHTML={{ __html: '{"error":true}' }}
          />
        ) : null}
      </head>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <main
          id="content"
          tabIndex={-1}
          className="body mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <p className="meta-kicker">Error {status}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
            {title}
          </h1>
          <p className="page-copy mt-4">{message}</p>
          <p className="mt-6">
            <a className="article-meta-link" href="/">
              Return to Micrantha Software
            </a>
          </p>
        </main>
      </body>
    </html>
  )
}
