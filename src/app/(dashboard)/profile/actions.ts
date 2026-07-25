"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";

export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;

  if (!name || !email) {
    return { error: "Name and email are required" };
  }

  try {
    // Check if email is already taken by another user
    if (email !== session.user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });
      if (existingUser) {
        return { error: "Email is already in use" };
      }
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { name, email },
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update profile" };
  }
}

export async function uploadProfileImage(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { error: "No image file provided" };
  }

  // Validate file type
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type.toLowerCase())) {
    return { error: "Invalid file type. Only JPG, PNG, WEBP, and GIF are allowed." };
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    return { error: "File size exceeds 5MB limit." };
  }

  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create target directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), "public", "uploads", "avatars");
    await mkdir(uploadDir, { recursive: true });

    // Generate filename
    const fileExt = file.name.split(".").pop() || "png";
    const filename = `avatar-${session.user.id}-${Date.now()}.${fileExt}`;
    const filePath = path.join(uploadDir, filename);

    // Save file to disk
    await writeFile(filePath, buffer);

    const imageUrl = `/uploads/avatars/${filename}`;

    // Delete previous image file if stored locally
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { image: true },
    });

    if (currentUser?.image && currentUser.image.startsWith("/uploads/avatars/")) {
      const oldPath = path.join(process.cwd(), "public", currentUser.image);
      try {
        await unlink(oldPath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    // Update database
    await prisma.user.update({
      where: { id: session.user.id },
      data: { image: imageUrl },
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/", "layout");

    return { success: true, imageUrl };
  } catch (error) {
    console.error("Failed to upload profile image:", error);
    return { error: "Failed to upload profile image." };
  }
}

export async function removeProfileImage() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { image: true },
    });

    if (currentUser?.image && currentUser.image.startsWith("/uploads/avatars/")) {
      const oldPath = path.join(process.cwd(), "public", currentUser.image);
      try {
        await unlink(oldPath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { image: null },
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/", "layout");

    return { success: true };
  } catch (error) {
    console.error("Failed to remove profile image:", error);
    return { error: "Failed to remove profile image." };
  }
}
