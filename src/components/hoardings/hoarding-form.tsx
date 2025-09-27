"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FieldError as ReactHookFieldError } from "react-hook-form";
import type { z } from "zod";
import { hoardingSchema, type HoardingFormValues } from "./schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/use-toast";
import LocationPicker from "../LocationPicker";

export function HoardingForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [currentLocation, setCurrentLocation] = React.useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const form = useForm<HoardingFormValues>({
    resolver: zodResolver(hoardingSchema),
    defaultValues: {
      name: "",
      address: "",
      status: "",
      latitude: 0,
      longitude: 0,
      width: undefined,
      height: undefined,
      price: undefined,
      ownerName: "",
      ownerContactNumber: "",
      notes: "",
      image: undefined,
    },
    mode: "onChange",
  });

  const handleLocationChange = (lat: number, lng: number) => {
    form.setValue("latitude", lat);
    form.setValue("longitude", lng);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
        form.setValue("latitude", latitude);
        form.setValue("longitude", longitude);
      });
    } else {
      toast({
        title: "Geolocation not supported",
        description: "Your browser does not support geolocation.",
      });
    }
  };

  async function onSubmit(values: HoardingFormValues) {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("address", values.address);
      if (values.status) formData.append("status", values.status);
      formData.append(
        "coordinates",
        `${values.longitude},${values.latitude}`
      );
      if (values.width) formData.append("width", String(values.width));
      if (values.height) formData.append("height", String(values.height));
      if (values.price) formData.append("price", String(values.price));
      if (values.ownerName) formData.append("ownerName", values.ownerName);
      if (values.ownerContactNumber)
        formData.append("ownerContactNumber", values.ownerContactNumber);
      if (values.notes) formData.append("notes", values.notes);
      const file = Array.isArray(values.image) ? values.image[0] : values.image;
      formData.append("image", file);

      const res = await fetch("/api/hoardings", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to create hoarding");
      }

      toast({
        title: "Hoarding created",
        description: "Your hoarding has been saved.",
      });
      router.push("/");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid gap-6"
      noValidate
      aria-label="Create new hoarding form"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            {...form.register("name")}
            placeholder="Main Street Billboard"
          />
          <FieldError err={form.formState.errors.name} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="status">Status</Label>
          <Input
            id="status"
            {...form.register("status")}
            placeholder="available | booked | maintenance"
          />
          <FieldError err={form.formState.errors.status} />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            {...form.register("address")}
            placeholder="123 Main St, Springfield"
          />
          <FieldError err={form.formState.errors.address} />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <div className="flex justify-between items-center">
            <Label>Location</Label>
            <Button type="button" onClick={getCurrentLocation} size="sm">
              Get Current Location
            </Button>
          </div>
          <LocationPicker
            onLocationChange={handleLocationChange}
            currentLocation={currentLocation}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="latitude">Latitude</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            {...form.register("latitude", { valueAsNumber: true })}
          />
          <FieldError err={form.formState.errors.latitude} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="longitude">Longitude</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            {...form.register("longitude", { valueAsNumber: true })}
          />
          <FieldError err={form.formState.errors.longitude} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="width">Width (m)</Label>
          <Input
            id="width"
            type="number"
            step="any"
            {...form.register("width", { valueAsNumber: true })}
          />
          <FieldError err={form.formState.errors.width} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="height">Height (m)</Label>
          <Input
            id="height"
            type="number"
            step="any"
            {...form.register("height", { valueAsNumber: true })}
          />
          <FieldError err={form.formState.errors.height} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="price">Price</Label>
          <Input
            id="price"
            type="number"
            step="any"
            {...form.register("price", { valueAsNumber: true })}
          />
          <FieldError err={form.formState.errors.price} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="ownerName">Owner Name</Label>
          <Input id="ownerName" {...form.register("ownerName")} />
          <FieldError err={form.formState.errors.ownerName} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="ownerContactNumber">Owner Contact</Label>
          <Input
            id="ownerContactNumber"
            {...form.register("ownerContactNumber")}
            placeholder="+1 555 555 5555"
          />
          <FieldError err={form.formState.errors.ownerContactNumber} />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" rows={4} {...form.register("notes")} />
          <FieldError err={form.formState.errors.notes} />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <Label htmlFor="image">Image</Label>
          <Input
            id="image"
            type="file"
            accept="image/*"
            capture="environment"
            {...form.register("image")}
          />
          <FieldError err={form.formState.errors.image} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save Hoarding"}
        </Button>
      </div>
    </form>
  );
}

function FieldError({ err }: { err?: ReactHookFieldError | { message?: string } }) {
  if (!err?.message) return null;
  return <p className="text-sm text-destructive">{err.message}</p>;
}