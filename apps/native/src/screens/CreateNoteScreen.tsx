import { ArrowLeft, Check, Plus, Sparkles, Wand2 } from "@tamagui/lucide-icons";
import { api } from "@packages/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  SlideInRight,
} from "react-native-reanimated";
import {
  Button,
  Checkbox,
  H2,
  Input,
  Label,
  Paragraph,
  Spinner,
  Stack,
  Text,
  TextArea,
  XStack,
  YStack,
  styled,
} from "tamagui";

const GlassHeader = styled(XStack, {
  backgroundColor: "rgba(18, 18, 26, 0.95)",
  borderBottomWidth: 1,
  borderBottomColor: "rgba(255, 255, 255, 0.05)",
  paddingHorizontal: "$medium",
  paddingVertical: "$medium",
  alignItems: "center",
  justifyContent: "space-between",
});

const IconButton = styled(Button, {
  width: 44,
  height: 44,
  borderRadius: 12,
  backgroundColor: "rgba(255, 255, 255, 0.05)",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.08)",
  pressStyle: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    scale: 0.95,
  },
  animation: "fast",
});

const GlassInput = styled(Input, {
  backgroundColor: "rgba(255, 255, 255, 0.03)",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.08)",
  borderRadius: "$medium",
  paddingHorizontal: "$medium",
  paddingVertical: "$medium",
  fontSize: 16,
  color: "$text",
  placeholderTextColor: "$textSubtle",
  focusStyle: {
    borderColor: "$primary",
    backgroundColor: "rgba(139, 92, 246, 0.05)",
  },
});

const GlassTextArea = styled(TextArea, {
  backgroundColor: "rgba(255, 255, 255, 0.03)",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.08)",
  borderRadius: "$medium",
  paddingHorizontal: "$medium",
  paddingVertical: "$medium",
  fontSize: 16,
  color: "$text",
  placeholderTextColor: "$textSubtle",
  minHeight: 200,
  focusStyle: {
    borderColor: "$primary",
    backgroundColor: "rgba(139, 92, 246, 0.05)",
  },
});

const AIFeatureCard = styled(XStack, {
  backgroundColor: "rgba(139, 92, 246, 0.08)",
  borderRadius: "$large",
  borderWidth: 1,
  borderColor: "rgba(139, 92, 246, 0.2)",
  padding: "$medium",
  alignItems: "center",
  gap: "$medium",
});

const CreateButton = styled(Button, {
  height: 56,
  borderRadius: "$medium",
  pressStyle: {
    scale: 0.98,
    opacity: 0.9,
  },
  animation: "fast",
});

export default function CreateNoteScreen({
  navigation,
}: {
  navigation: any;
}) {
  const createNote = useMutation(api.notes.createNote);
  const openaiKeySet = useQuery(api.openai.openaiKeySet) ?? true;

  const [isAdvancedSummarizationEnabled, setIsAdvancedSummarizationEnabled] =
    useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const createUserNote = async () => {
    if (!noteTitle.trim()) {
      Alert.alert("Missing Title", "Please enter a title for your note");
      return;
    }
    if (!noteContent.trim()) {
      Alert.alert("Missing Content", "Please enter content for your note");
      return;
    }

    setIsCreating(true);

    try {
      await createNote({
        title: noteTitle.trim(),
        content: noteContent.trim(),
        isSummary: isAdvancedSummarizationEnabled,
      });
      navigation.navigate("NotesDashboardScreen");
    } catch (error: any) {
      let errorMessage = "Failed to create note. ";
      if (error.message?.includes("User not found")) {
        errorMessage += "Please make sure you're logged in.";
      } else if (
        error.message?.includes("NetworkError") ||
        error.message?.includes("Failed to fetch")
      ) {
        errorMessage += "Please check your internet connection.";
      } else {
        errorMessage += error.message || "Please try again.";
      }
      Alert.alert("Error", errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <YStack flex={1} backgroundColor="$background">
      {/* Header */}
      <Animated.View entering={FadeInUp.duration(500)}>
        <GlassHeader>
          <IconButton
            onPress={() => navigation.goBack()}
            icon={<ArrowLeft size={22} color="$text" />}
          />
          <H2 fontSize={18} fontWeight="600" color="$text">
            New Note
          </H2>
          <Stack width={44} />
        </GlassHeader>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <YStack padding="$large" gap="$large">
            {/* Title Input */}
            <Animated.View entering={FadeInDown.duration(500).delay(100)}>
              <YStack gap="$small">
                <Label fontSize={14} fontWeight="600" color="$textMuted">
                  Title
                </Label>
                <GlassInput
                  value={noteTitle}
                  onChangeText={setNoteTitle}
                  placeholder="Give your note a title..."
                />
              </YStack>
            </Animated.View>

            {/* Content Input */}
            <Animated.View entering={FadeInDown.duration(500).delay(200)}>
              <YStack gap="$small">
                <Label fontSize={14} fontWeight="600" color="$textMuted">
                  Content
                </Label>
                <GlassTextArea
                  value={noteContent}
                  onChangeText={setNoteContent}
                  placeholder="Start writing your thoughts..."
                  textAlignVertical="top"
                />
              </YStack>
            </Animated.View>

            {/* AI Features Section */}
            <Animated.View entering={FadeInDown.duration(500).delay(300)}>
              <YStack gap="$medium">
                <XStack alignItems="center" gap="$small">
                  <Wand2 size={18} color="$primary" />
                  <Label fontSize={14} fontWeight="600" color="$textMuted">
                    AI Features
                  </Label>
                </XStack>

                <AIFeatureCard
                  opacity={openaiKeySet ? 1 : 0.5}
                  onPress={() =>
                    openaiKeySet &&
                    setIsAdvancedSummarizationEnabled(!isAdvancedSummarizationEnabled)
                  }
                >
                  <Stack
                    width={44}
                    height={44}
                    borderRadius={12}
                    backgroundColor="$primarySoft"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Sparkles size={22} color="$primary" />
                  </Stack>
                  <YStack flex={1}>
                    <Text fontSize={15} fontWeight="600" color="$text">
                      AI Summarization
                    </Text>
                    <Paragraph fontSize={13} color="$textMuted">
                      {openaiKeySet
                        ? "Generate an AI-powered summary"
                        : "OPENAI_API_KEY required"}
                    </Paragraph>
                  </YStack>
                  <Checkbox
                    size="$5"
                    checked={isAdvancedSummarizationEnabled}
                    onCheckedChange={(checked) =>
                      openaiKeySet &&
                      setIsAdvancedSummarizationEnabled(checked as boolean)
                    }
                    disabled={!openaiKeySet}
                    borderColor="$primary"
                    backgroundColor={
                      isAdvancedSummarizationEnabled
                        ? "$primary"
                        : "transparent"
                    }
                  >
                    <Checkbox.Indicator>
                      <Check size={16} color="#fff" />
                    </Checkbox.Indicator>
                  </Checkbox>
                </AIFeatureCard>
              </YStack>
            </Animated.View>
          </YStack>
        </ScrollView>

        {/* Create Button */}
        <Animated.View
          entering={SlideInRight.duration(500).delay(400)}
          style={{
            position: "absolute",
            bottom: 30,
            left: 24,
            right: 24,
          }}
        >
          <CreateButton
            onPress={createUserNote}
            disabled={isCreating}
            unstyled
          >
            <LinearGradient
              colors={
                isCreating
                  ? ["#6b6b6b", "#4a4a4a"]
                  : ["#8b5cf6", "#06b6d4"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                height: 56,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 10,
              }}
            >
              {isCreating ? (
                <Spinner size="small" color="#fff" />
              ) : (
                <>
                  <Plus size={22} color="#fff" strokeWidth={2.5} />
                  <Text fontSize={17} fontWeight="600" color="#fff">
                    Create Note
                  </Text>
                </>
              )}
            </LinearGradient>
          </CreateButton>
        </Animated.View>
      </KeyboardAvoidingView>
    </YStack>
  );
}
