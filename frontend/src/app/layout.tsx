import '@mantine/core/styles.css'
import '../globals.css'

import { Suspense } from 'react'

import { mantineHtmlProps, createTheme, MantineProvider, Container, ColorSchemeScript } from '@mantine/core'
import { PublicEnvScript } from 'next-runtime-env'

import { GlobalStateProvider } from '@/app/_context/GlobalStateProvider'
import Intro from '@/app/_components/Intro'

const theme = createTheme({})

export const metadata = {
  title: 'Verifiable Credential Playground',
  description: 'Playground provided by Gaia X'
}

export default function RootLayout({ children }: { children: any }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <title>Verifiable Credential Playground</title>
        <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no" />
        <link rel="shortcut icon" href="/playground/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/playground/apple-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/playground/icon.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/playground/icon.png" />
        <ColorSchemeScript defaultColorScheme="auto" />
        <PublicEnvScript />
      </head>

      <body>
        <main>
          <MantineProvider theme={theme}>
            <GlobalStateProvider>
              <Container fluid>
                <Container fluid mb={38}>
                  <Intro />
                </Container>

                <Suspense fallback={<></>}>{children}</Suspense>
              </Container>
            </GlobalStateProvider>
          </MantineProvider>
        </main>
      </body>
    </html>
  )
}
