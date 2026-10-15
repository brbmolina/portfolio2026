import { Outlet, ScrollRestoration } from 'react-router'

export function RootLayout() {
  return (
    <>
      <main>
        <Outlet />
      </main>
      {/* También hace scroll a los anclajes (/#work) al navegar */}
      <ScrollRestoration />
    </>
  )
}
