import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SettingsForm } from "./settings-form";

export const metadata = {
  title: "Settings | Tindahan",
  description: "Manage your application settings.",
};

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your application preferences and store settings.</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <SettingsForm />
      </div>
    </div>
  );
}
