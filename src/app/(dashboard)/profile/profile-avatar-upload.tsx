"use client";

import { useState, useRef, ChangeEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { uploadProfileImage, removeProfileImage } from "./actions";

interface ProfileAvatarUploadProps {
  user: {
    name: string | null;
    image?: string | null;
  };
}

export function ProfileAvatarUpload({ user }: ProfileAvatarUploadProps) {
  const [currentImage, setCurrentImage] = useState<string | null>(user.image || null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB");
      return;
    }

    // Validate format
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      toast.error("Please select a valid image file (JPG, PNG, WEBP, GIF)");
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewImage(objectUrl);
  }

  function handleCancelPreview() {
    if (previewImage) {
      URL.revokeObjectURL(previewImage);
    }
    setPreviewImage(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleUpload() {
    if (!selectedFile) return;

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    const result = await uploadProfileImage(formData);
    setIsLoading(false);

    if (result.error) {
      toast.error(result.error);
    } else if (result.imageUrl) {
      toast.success("Profile image updated successfully");
      setCurrentImage(result.imageUrl);
      handleCancelPreview();
    }
  }

  async function handleRemove() {
    setIsLoading(true);
    const result = await removeProfileImage();
    setIsLoading(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Profile image removed");
      setCurrentImage(null);
      handleCancelPreview();
    }
  }

  const displayImage = previewImage || currentImage;

  return (
    <Card className="border-0 shadow-sm ring-1 ring-border">
      <CardHeader>
        <CardTitle>Profile Picture</CardTitle>
        <CardDescription>Upload a custom avatar for your account.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-6 pt-2 pb-6">
        <div className="relative group">
          <Avatar className="h-32 w-32 ring-4 ring-muted shadow-md transition-transform group-hover:scale-[1.02]">
            {displayImage ? (
              <AvatarImage src={displayImage} alt={user.name || "User Avatar"} />
            ) : null}
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-3xl">
              {initials}
            </AvatarFallback>
          </Avatar>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 cursor-pointer"
            title="Change profile picture"
          >
            <Camera className="h-5 w-5" />
            <span className="sr-only">Upload profile picture</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileSelect}
          className="hidden"
        />

        {selectedFile ? (
          <div className="flex flex-col items-center gap-3 w-full max-w-xs">
            <p className="text-xs text-muted-foreground truncate max-w-full">
              Selected: <span className="font-medium text-foreground">{selectedFile.name}</span>
            </p>
            <div className="flex gap-2 w-full">
              <Button
                type="button"
                onClick={handleUpload}
                disabled={isLoading}
                className="flex-1 cursor-pointer"
                size="sm"
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelPreview}
                disabled={isLoading}
                className="flex-1 cursor-pointer"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              size="sm"
              className="cursor-pointer"
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload Image
            </Button>

            {currentImage && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleRemove}
                disabled={isLoading}
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                Remove
              </Button>
            )}
          </div>
        )}
        <p className="text-xs text-muted-foreground text-center">
          Allowed formats: JPG, PNG, WEBP or GIF. Max size 5MB.
        </p>
      </CardContent>
    </Card>
  );
}
