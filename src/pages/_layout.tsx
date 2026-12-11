'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PropsWithChildren, useEffect } from 'react'
import { WagmiProvider, createConfig, http } from 'wagmi'
import { mainnet } from 'wagmi/chains'

const config = createConfig({
  chains: [mainnet],
  transports: {
    [mainnet.id]: http('https://ethereum-rpc.publicnode.com', {
      batch: true,
    }),
  },
})

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
})

// Always print with the light theme, then restore dark mode afterwards
function usePrintLightTheme() {
  useEffect(() => {
    const root = document.documentElement
    let wasDark = false
    const beforePrint = () => {
      wasDark = root.dataset.vocsTheme === 'dark'
      // Vocs sets both; code blocks follow `color-scheme` via light-dark()
      root.dataset.vocsTheme = 'light'
      root.style.colorScheme = 'light'
    }
    const afterPrint = () => {
      if (!wasDark) return
      root.dataset.vocsTheme = 'dark'
      root.style.colorScheme = 'dark'
    }
    window.addEventListener('beforeprint', beforePrint)
    window.addEventListener('afterprint', afterPrint)
    return () => {
      window.removeEventListener('beforeprint', beforePrint)
      window.removeEventListener('afterprint', afterPrint)
    }
  }, [])
}

export default function Layout({ children }: PropsWithChildren) {
  usePrintLightTheme()

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  )
}
