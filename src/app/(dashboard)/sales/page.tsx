import { Metadata } from "next"
import { POSScreen } from "./pos-screen"

export const metadata: Metadata = {
  title: "Point of Sale",
}

export default function SalesPage() {
  return (
    <div className="p-6 md:p-8 flex flex-col space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Point of Sale</h1>
      <POSScreen />
    </div>
  )
}

