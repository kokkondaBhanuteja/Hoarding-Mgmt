"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { HoardingCard } from "./hoarding-card"
import type { HoardingListItem } from "@/types/hoarding"

type ApiResponse = {
  data: HoardingListItem[]
  message?: string
}

const fetcher = async (url: string): Promise<HoardingListItem[]> => {
  const res = await fetch(url, { cache: "no-store" })

  if (!res.ok) {
    throw new Error(`Failed to load: ${res.status}`)
  }
  
  // 1. Get the full JSON response
  const responseJson: ApiResponse = await res.json()
  
  // 2. Return the nested 'data' property, which is the array you need
  return responseJson.data 
}

export function HoardingListClient() {
  const { data, isLoading, error } = useSWR<HoardingListItem[]>("/api/hoardings", fetcher)
  const [q, setQ] = useState("")

  const filtered = useMemo(() => {
    // Your useMemo logic is correct and doesn't need to change.
    // It will now receive a proper array or 'undefined' from useSWR.
    if (!data) return []
    const term = q.trim().toLowerCase()
    if (!term) return data
    return data.filter((i) => {
      const hay = `${i.name ?? ""} ${i.address ?? ""} ${i.status ?? ""}`.toLowerCase()
      return hay.includes(term)
    })
  }, [data, q])

  if (error) {
    return <p className="text-destructive">Error loading hoardings.</p>
  }

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-3">
        <Input
          placeholder="Search by name, address, or status"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-sm"
          aria-label="Search hoardings"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <HoardingCard key={item._id} item={item} />
          ))}
          {filtered.length === 0 && <p className="text-muted-foreground col-span-full text-center">No hoardings match your search.</p>}
        </div>
      )}
    </div>
  )
}