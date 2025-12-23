import {
  ArrowLeft,
  FileText,
  Sparkles,
} from "@tamagui/lucide-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { ScrollView } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInLeft,
  SlideInRight,
} from "react-native-reanimated";
import {
  Button,
  H2,
  Paragraph,
  Stack,
  Text,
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

const TabButton = styled(Button, {
  flex: 1,
  height: 48,
  borderRadius: 12,
  backgroundColor: "transparent",
  borderWidth: 0,
  pressStyle: {
    opacity: 0.8,
  },
  animation: "fast",
});

const ContentCard = styled(YStack, {
  backgroundColor: "rgba(255, 255, 255, 0.03)",
  borderRadius: "$large",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.06)",
  padding: "$large",
  marginHorizontal: "$large",
  marginTop: "$large",
});

export default function InsideNoteScreen({
  route,
  navigation,
}: {
  route: any;
  navigation: any;
}) {
  const { item } = route.params;
  const [activeTab, setActiveTab] = useState<"original" | "summary">("original");

  const hasSummary = !!item.summary;

  return (
    <YStack flex={1} backgroundColor="$background">
      {/* Header */}
      <Animated.View entering={FadeInUp.duration(500)}>
        <GlassHeader>
          <IconButton
            onPress={() => navigation.goBack()}
            icon={<ArrowLeft size={22} color="$text" />}
          />
          <H2
            fontSize={18}
            fontWeight="600"
            color="$text"
            numberOfLines={1}
            flex={1}
            textAlign="center"
            paddingHorizontal="$small"
          >
            {item.title}
          </H2>
          <Stack width={44} />
        </GlassHeader>
      </Animated.View>

      {/* Tab Switcher */}
      <Animated.View entering={FadeInDown.duration(500).delay(100)}>
        <XStack
          marginHorizontal="$large"
          marginTop="$large"
          backgroundColor="rgba(255, 255, 255, 0.03)"
          borderRadius={16}
          padding="$tiny"
          borderWidth={1}
          borderColor="rgba(255, 255, 255, 0.06)"
        >
          <TabButton
            onPress={() => setActiveTab("original")}
          >
            {activeTab === "original" ? (
              <LinearGradient
                colors={["#8b5cf6", "#06b6d4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  borderRadius: 12,
                }}
              />
            ) : null}
            <XStack alignItems="center" gap="$small" zIndex={1}>
              <FileText
                size={18}
                color={activeTab === "original" ? "#fff" : "$textMuted"}
              />
              <Text
                fontSize={15}
                fontWeight="600"
                color={activeTab === "original" ? "#fff" : "$textMuted"}
              >
                Original
              </Text>
            </XStack>
          </TabButton>

          <TabButton
            onPress={() => hasSummary && setActiveTab("summary")}
            opacity={hasSummary ? 1 : 0.4}
            disabled={!hasSummary}
          >
            {activeTab === "summary" ? (
              <LinearGradient
                colors={["#8b5cf6", "#06b6d4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  borderRadius: 12,
                }}
              />
            ) : null}
            <XStack alignItems="center" gap="$small" zIndex={1}>
              <Sparkles
                size={18}
                color={activeTab === "summary" ? "#fff" : "$textMuted"}
              />
              <Text
                fontSize={15}
                fontWeight="600"
                color={activeTab === "summary" ? "#fff" : "$textMuted"}
              >
                Summary
              </Text>
            </XStack>
          </TabButton>
        </XStack>
      </Animated.View>

      {/* Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {activeTab === "original" ? (
          <Animated.View
            entering={SlideInLeft.duration(400)}
            key="original"
          >
            <ContentCard>
              <XStack alignItems="center" gap="$small" marginBottom="$medium">
                <Stack
                  width={36}
                  height={36}
                  borderRadius={10}
                  backgroundColor="$primarySoft"
                  alignItems="center"
                  justifyContent="center"
                >
                  <FileText size={18} color="$primary" />
                </Stack>
                <Text fontSize={14} fontWeight="600" color="$textMuted">
                  Original Content
                </Text>
              </XStack>
              <Paragraph
                fontSize={16}
                lineHeight={26}
                color="$text"
                textAlign="left"
              >
                {item.content}
              </Paragraph>
            </ContentCard>
          </Animated.View>
        ) : (
          <Animated.View
            entering={SlideInRight.duration(400)}
            key="summary"
          >
            <ContentCard>
              <XStack alignItems="center" gap="$small" marginBottom="$medium">
                <Stack
                  width={36}
                  height={36}
                  borderRadius={10}
                  backgroundColor="$secondarySoft"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Sparkles size={18} color="$secondary" />
                </Stack>
                <Text fontSize={14} fontWeight="600" color="$textMuted">
                  AI Summary
                </Text>
              </XStack>
              <Paragraph
                fontSize={16}
                lineHeight={26}
                color="$text"
                textAlign="left"
              >
                {item.summary || "No summary available"}
              </Paragraph>
            </ContentCard>

            {/* Decorative AI badge */}
            <Animated.View entering={FadeIn.duration(600).delay(200)}>
              <XStack
                alignSelf="center"
                marginTop="$large"
                paddingHorizontal="$medium"
                paddingVertical="$small"
                backgroundColor="rgba(6, 182, 212, 0.1)"
                borderRadius={20}
                borderWidth={1}
                borderColor="rgba(6, 182, 212, 0.2)"
                alignItems="center"
                gap="$small"
              >
                <Sparkles size={14} color="$secondary" />
                <Text fontSize={12} color="$secondary" fontWeight="500">
                  Generated with AI
                </Text>
              </XStack>
            </Animated.View>
          </Animated.View>
        )}
      </ScrollView>
    </YStack>
  );
}
