import { notFound } from "next/navigation";
import ProfileClient from "./ProfileClient";

// Scratch page for the profile button, menu and dialogs.
export default function ProfilePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ProfileClient />;
}
