import { notFound } from "next/navigation";
import ProfileClient from "./ProfileClient";

// Scratch page for the profile button, menu and dialogs.
export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { v } = await searchParams;
  return <ProfileClient variant={v ?? ""} />;
}
