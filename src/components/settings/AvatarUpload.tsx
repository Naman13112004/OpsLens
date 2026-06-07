"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { Upload, Loader2, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface AvatarUploadProps {
  userId: string;
  initialUrl?: string | null;
  name: string;
}

export function AvatarUpload({ userId, initialUrl, name }: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    setIsUploading(true);
    try {
      const res = await fetch(`/api/users/${userId}/avatar`, {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error || "Failed to upload avatar");
        return;
      }

      toast.success("Avatar updated successfully");
      setAvatarUrl(json.data.avatarUrl);
      window.location.reload(); // Refresh to update layout avatar
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="flex items-center gap-6">
      <Avatar className="w-24 h-24 border border-border/60">
        <AvatarImage src={avatarUrl || undefined} />
        <AvatarFallback className="text-2xl bg-muted">
          {name.substring(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Profile Picture</h3>
        <p className="text-xs text-muted-foreground max-w-[200px]">
          Upload a new avatar. JPG, GIF or PNG. Max size of 5MB.
        </p>
        
        <div className="pt-2">
          <input
            type="file"
            id="avatar-upload"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            {isUploading ? "Uploading..." : "Upload Image"}
          </Button>
        </div>
      </div>
    </div>
  );
}
