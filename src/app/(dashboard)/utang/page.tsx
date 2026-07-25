import { Metadata } from "next"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { UtangClient } from "./utang-client"

export const metadata: Metadata = {
  title: "Utang | Tindahan",
}

export default async function UtangPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const records = await prisma.utang.findMany({
    orderBy: { createdAt: "desc" },
  })

  // Format records to be plain objects for client component
  const serializedRecords = records.map(r => ({
    ...r,
    amount: Number(r.amount),
    paidAmount: Number(r.paidAmount),
    createdAt: r.createdAt.toISOString(),
    dueDate: r.dueDate ? r.dueDate.toISOString() : null,
    updatedAt: r.updatedAt.toISOString(),
  }))

  return <UtangClient records={serializedRecords} />
}
