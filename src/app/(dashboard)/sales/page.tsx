import { Metadata } from "next"
import { POSScreen } from "./pos-screen"

export const metadata: Metadata = {
  title: "Point of Sale",
}

export default function SalesPage() {
  return (
    <div className="p-8 h-[calc(100vh-4rem)] flex flex-col">
      <h1 className="text-3xl font-bold tracking-tight mb-6">Point of Sale</h1>
      <POSScreen />
    </div>
  )
}
