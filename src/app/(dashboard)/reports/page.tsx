import { Metadata } from "next"
import { ReportsView } from "./reports-view"

export const metadata: Metadata = {
  title: "Reports",
}

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Sales Reports</h1>
        <p className="text-muted-foreground mt-1">Analyze revenue and product performance.</p>
      </div>
      
      <ReportsView />
    </div>
  )
}
