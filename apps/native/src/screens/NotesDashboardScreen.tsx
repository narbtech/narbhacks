import { useUser } from "@clerk/clerk-expo";
import { FileText, Plus, Search, Sparkles } from "@tamagui/lucide-icons";
import { api } from "@packages/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { FlatList, Pressable } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  Layout,
} from "react-native-reanimated";
import {
  Avatar,
  Button,
  H2,
  Input,
  Paragraph,
  Stack,
  Text,
  XStack,
  YStack,
  styled,
} from "tamagui";

const GlassHeader = styled(XStack, {
  backgroundColor: "rgba(18, 18, 26, 0.9)",
  borderBottomWidth: 1,
  borderBottomColor: "rgba(255, 255, 255, 0.05)",
  paddingHorizontal: "$large",
  paddingVertical: "$medium",
  alignItems: "center",
  justifyContent: "space-between",
});

const SearchContainer = styled(XStack, {
  backgroundColor: "rgba(255, 255, 255, 0.05)",
  borderRadius: "$medium",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.08)",
  paddingHorizontal: "$medium",
  alignItems: "center",
  height: 48,
  focusStyle: {
    borderColor: "$primary",
    backgroundColor: "rgba(139, 92, 246, 0.1)",
  },
});

const NoteCard = styled(YStack, {
  backgroundColor: "rgba(255, 255, 255, 0.03)",
  borderRadius: "$large",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.06)",
  padding: "$large",
  marginHorizontal: "$large",
  marginBottom: "$medium",
  pressStyle: {
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderColor: "rgba(139, 92, 246, 0.3)",
    scale: 0.98,
  },
  animation: "fast",
});

const FAB = styled(Button, {
  width: 56,
  height: 56,
  borderRadius: 28,
  position: "absolute",
  bottom: 30,
  right: 24,
  shadowColor: "$primary",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.4,
  shadowRadius: 12,
  elevation: 8,
  pressStyle: {
    scale: 0.95,
  },
  animation: "bouncy",
});

const EmptyStateCard = styled(YStack, {
  backgroundColor: "rgba(255, 255, 255, 0.03)",
  borderRadius: "$xlarge",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.06)",
  borderStyle: "dashed",
  padding: "$xxlarge",
  marginHorizontal: "$large",
  marginTop: "$xlarge",
  alignItems: "center",
  justifyContent: "center",
});

const AnimatedNoteCard = Animated.createAnimatedComponent(NoteCard);

const NotesDashboardScreen = ({ navigation }: { navigation: any }) => {
  const user = useUser();
  const imageUrl = user?.user?.imageUrl;
  const firstName = user?.user?.firstName;

  const allNotes = useQuery(api.notes.getNotes);
  const [search, setSearch] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const finalNotes = search
    ? allNotes?.filter(
        (note) =>
          note.title.toLowerCase().includes(search.toLowerCase()) ||
          note.content.toLowerCase().includes(search.toLowerCase())
      )
    : allNotes;

  const renderItem = ({
    item,
    index,
  }: {
    item: NonNullable<typeof allNotes>[number];
    index: number;
  }) => (
    <AnimatedNoteCard
      entering={FadeInDown.duration(400).delay(index * 100)}
      layout={Layout.springify()}
      onPress={() =>
        navigation.navigate("InsideNoteScreen", {
          item: item,
        })
      }
    >
      <XStack alignItems="flex-start" gap="$medium">
        <Stack
          width={40}
          height={40}
          borderRadius={10}
          backgroundColor="$primarySoft"
          alignItems="center"
          justifyContent="center"
        >
          <FileText size={20} color="$primary" />
        </Stack>
        <YStack flex={1} gap="$tiny">
          <Text
            fontSize={16}
            fontWeight="600"
            color="$text"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.title}
          </Text>
          <Paragraph
            fontSize={14}
            color="$textMuted"
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.content}
          </Paragraph>
          {item.summary && (
            <XStack alignItems="center" gap="$tiny" marginTop="$tiny">
              <Sparkles size={12} color="$secondary" />
              <Text fontSize={12} color="$secondary">
                AI Summary available
              </Text>
            </XStack>
          )}
        </YStack>
      </XStack>
    </AnimatedNoteCard>
  );

  return (
    <YStack flex={1} backgroundColor="$background">
      {/* Header */}
      <Animated.View entering={FadeInUp.duration(600)}>
        <GlassHeader>
          <YStack>
            <Text fontSize={13} color="$textSubtle">
              Welcome back
            </Text>
            <H2 fontSize={22} fontWeight="700" color="$text">
              {firstName || "Your Notes"}
            </H2>
          </YStack>
          <Pressable>
            {imageUrl ? (
              <Avatar circular size="$4" borderWidth={2} borderColor="$primary">
                <Avatar.Image src={imageUrl} />
                <Avatar.Fallback backgroundColor="$surface" />
              </Avatar>
            ) : (
              <Stack
                width={44}
                height={44}
                borderRadius={22}
                backgroundColor="$surface"
                borderWidth={2}
                borderColor="$primary"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize={18} fontWeight="600" color="$primary">
                  {firstName?.[0] || "U"}
                </Text>
              </Stack>
            )}
          </Pressable>
        </GlassHeader>
      </Animated.View>

      {/* Search */}
      <Animated.View entering={FadeInUp.duration(600).delay(100)}>
        <YStack paddingHorizontal="$large" paddingVertical="$medium">
          <SearchContainer
            borderColor={isFocused ? "$primary" : "rgba(255, 255, 255, 0.08)"}
            backgroundColor={
              isFocused
                ? "rgba(139, 92, 246, 0.08)"
                : "rgba(255, 255, 255, 0.05)"
            }
          >
            <Search size={20} color={isFocused ? "$primary" : "$textMuted"} />
            <Input
              flex={1}
              value={search}
              onChangeText={setSearch}
              placeholder="Search your notes..."
              placeholderTextColor="$textSubtle"
              backgroundColor="transparent"
              borderWidth={0}
              fontSize={15}
              color="$text"
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
          </SearchContainer>
        </YStack>
      </Animated.View>

      {/* Notes List */}
      {!finalNotes || finalNotes.length === 0 ? (
        <Animated.View entering={FadeIn.duration(600).delay(200)}>
          <EmptyStateCard>
            <Stack
              width={80}
              height={80}
              borderRadius={40}
              backgroundColor="$primarySoft"
              alignItems="center"
              justifyContent="center"
              marginBottom="$large"
            >
              <FileText size={36} color="$primary" />
            </Stack>
            <H2 fontSize={20} fontWeight="600" color="$text" textAlign="center">
              No notes yet
            </H2>
            <Paragraph
              fontSize={15}
              color="$textMuted"
              textAlign="center"
              marginTop="$small"
            >
              Create your first note to get started
            </Paragraph>
          </EmptyStateCard>
        </Animated.View>
      ) : (
        <FlatList
          data={finalNotes}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 100 }}
        />
      )}

      {/* FAB */}
      <Animated.View entering={FadeInUp.duration(600).delay(300)}>
        <FAB
          onPress={() => navigation.navigate("CreateNoteScreen")}
          unstyled
        >
          <LinearGradient
            colors={["#8b5cf6", "#06b6d4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Plus size={28} color="#fff" strokeWidth={2.5} />
          </LinearGradient>
        </FAB>
      </Animated.View>
    </YStack>
  );
};

export default NotesDashboardScreen;
