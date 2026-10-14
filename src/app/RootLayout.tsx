import { Outlet, ScrollRestoration } from 'react-router'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export function RootLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      {/* También hace scroll a los anclajes (/#proyectos) al navegar */}
      <ScrollRestoration />
    </>
  )
}
