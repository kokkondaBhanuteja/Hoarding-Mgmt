"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Hoarding } from "@/types/hoarding";
import { HoardingUpdateForm } from "./hoarding-update-form";
import Image from "next/image";

type Props = {
  item: Hoarding;
  isOpen: boolean;
  onClose: () => void;
};

export function HoardingDetailsModal({ item, isOpen, onClose }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{item.name || "Hoarding Details"}</DialogTitle>
          <DialogDescription>
            {item.address || "No address provided."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {item.imageUrl && (
            <div className="relative aspect-video bg-muted rounded-md overflow-hidden">
              <Image
                src={item.imageUrl}
                alt={item.name || "Hoarding image"}
                fill
                className="object-cover"
              />
            </div>
          )}
          <HoardingUpdateForm item={item} />
        </div>
      </DialogContent>
    </Dialog>
  );
}