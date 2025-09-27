import { HoardingListClient } from "@/components/hoardings/hoarding-list-client"

export default function HoardingsPage() {
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Hoardings</h1>
      </div>
      <HoardingListClient />
    </div>
  )
}
