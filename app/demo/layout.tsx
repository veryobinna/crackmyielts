import Navigation from '@/components/Navigation'

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navigation />
      <main className="pt-20">{children}</main>
    </>
  )
}
