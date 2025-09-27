import { HoardingForm } from "@/components/hoardings/hoarding-form"

export default function NewHoardingPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-6">Add New Hoarding</h1>
      <HoardingForm />
    </div>
  )
}
