"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Hoarding } from "@/types/hoarding";
import { HoardingDetailsModal } from "./hoarding-details-modal";
import { useState } from "react";

type Props = {
  item: Hoarding;
};

export function HoardingCard({ item }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Card className="overflow-hidden" onClick={() => setIsModalOpen(true)}>
        <div className="relative aspect-video bg-muted">
          <Image
            src={
              item.imageUrl ||
              "/placeholder.svg?height=360&width=640&query=hoarding placeholder image"
            }
            alt={item.name ? `${item.name} image` : "Hoarding image"}
            fill
            sizes="(max-width:768px) 100vw, 33vw"
            className="object-cover"
          />
        </div>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between gap-2">
            <span className="truncate">{item.name || "Untitled Hoarding"}</span>
            {item.status ? <Badge>{item.status}</Badge> : null}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p className="truncate">{item.address || "No address provided"}</p>
          <p className="mt-1">{`Coords: ${item.location.coordinates[1].toFixed(
            4
          )}, ${item.location.coordinates[0].toFixed(4)}`}</p>
        </CardContent>
      </Card>
      {isModalOpen && (
        <HoardingDetailsModal
          item={item}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}