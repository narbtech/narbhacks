"use client";

import { YStack } from "tamagui";
import Header from "@/components/Header";
import Notes from "@/components/notes/Notes";

export default function NotesPage() {
  return (
    <YStack flex={1} backgroundColor="$background" minHeight="100vh">
      <Header />
      <Notes />
    </YStack>
  );
}
