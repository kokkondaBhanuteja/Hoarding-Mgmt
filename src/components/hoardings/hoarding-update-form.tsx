"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  updateHoardingSchema,
  type UpdateHoardingFormValues,
} from "./schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/use-toast";
import type { Hoarding } from "@/types/hoarding";

type Props = {
  item: Hoarding;
};

export function HoardingUpdateForm({ item }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const form = useForm<UpdateHoardingFormValues>({
    resolver: zodResolver(updateHoardingSchema),
    defaultValues: {
      name: item.name || "",
      address: item.address || "",
      status: item.status || "",
      latitude: item.location.coordinates[1],
      longitude: item.location.coordinates[0],
      width: item.width,
      height: item.height,
      price: item.price,
      ownerName: item.ownerName || "",
      ownerContactNumber: item.ownerContactNumber || "",
      notes: item.notes || "",
      image: undefined,
    },
    mode: "onChange",
  });

  async function onSubmit(values: UpdateHoardingFormValues) {
    try {
      setSubmitting(true);
      const formData = new FormData();
      if (values.name) formData.append("name", values.name);
      if (values.address) formData.append("address", values.address);
      if (values.status) formData.append("status", values.status);
      if (values.latitude && values.longitude)
        formData.append("coordinates", `${values.longitude},${values.latitude}`);
      if (values.width) formData.append("width", String(values.width));
      if (values.height) formData.append("height", String(values.height));
      if (values.price) formData.append("price", String(values.price));
      if (values.ownerName) formData.append("ownerName", values.ownerName);
      if (values.ownerContactNumber)
        formData.append("ownerContactNumber", values.ownerContactNumber);
      if (values.notes) formData.append("notes", values.notes);
      if (values.image) {
        const file = Array.isArray(values.image)
          ? values.image[0]
          : values.image;
        formData.append("image", file);
      }

      const res = await fetch(`/api/hoardings/${item._id}`, {
        method: "PATCH",
        body: formData,
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to update hoarding");
      }

      toast({
        title: "Hoarding updated",
        description: "Your hoarding has been updated.",
      });
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      toast({ title: "Error", description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
      {/* Form fields are similar to HoardingForm, so they are omitted for brevity */}
      <Button type="submit" disabled={submitting}>
        {submitting ? "Updating..." : "Update Hoarding"}
      </Button>
    </form>
  );
}