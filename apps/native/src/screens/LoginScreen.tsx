import { useAuth, useOAuth } from "@clerk/clerk-expo";
import { Apple, Chrome } from "@tamagui/lucide-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Alert, Image } from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import {
  Button,
  H1,
  Paragraph,
  Separator,
  Stack,
  Text,
  XStack,
  YStack,
  styled,
} from "tamagui";

const GlassCard = styled(YStack, {
  backgroundColor: "rgba(18, 18, 26, 0.7)",
  borderRadius: "$xlarge",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.1)",
  padding: "$xlarge",
  alignItems: "center",
});

const OAuthButton = styled(Button, {
  height: 56,
  borderRadius: "$medium",
  backgroundColor: "rgba(255, 255, 255, 0.05)",
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.1)",
  pressStyle: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderColor: "rgba(139, 92, 246, 0.5)",
    scale: 0.98,
  },
  hoverStyle: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  animation: "fast",
});

const AnimatedStack = Animated.createAnimatedComponent(Stack);
const AnimatedYStack = Animated.createAnimatedComponent(YStack);

const LoginScreen = ({ navigation }: { navigation: any }) => {
  const { isSignedIn } = useAuth();

  const { startOAuthFlow: startGoogleAuthFlow } = useOAuth({
    strategy: "oauth_google",
  });
  const { startOAuthFlow: startAppleAuthFlow } = useOAuth({
    strategy: "oauth_apple",
  });

  // Floating animation for logo
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2000 }),
        withTiming(0, { duration: 2000 })
      ),
      -1,
      true
    );
  }, [translateY]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  useEffect(() => {
    if (isSignedIn) {
      navigation.navigate("NotesDashboardScreen");
    }
  }, [isSignedIn, navigation]);

  const onPress = async (authType: string) => {
    try {
      if (authType === "google") {
        const result = await startGoogleAuthFlow();
        const { createdSessionId, setActive, signUp } = result;

        if (createdSessionId && setActive) {
          await setActive({ session: createdSessionId });
          navigation.navigate("NotesDashboardScreen");
        } else if (signUp && signUp.status === "missing_requirements") {
          const isPhoneRequired =
            signUp.requiredFields.includes("phone_number");

          if (isPhoneRequired) {
            try {
              await signUp.update({ phoneNumber: "+1234567890" });
              const { createdSessionId: newSessionId } = await signUp.create(
                {}
              );
              if (newSessionId && setActive) {
                await setActive({ session: newSessionId });
                navigation.navigate("NotesDashboardScreen");
              }
            } catch (_updateError) {
              Alert.alert(
                "Configuration Issue",
                "Please update your Clerk dashboard settings to make phone number optional."
              );
            }
          } else {
            try {
              const { createdSessionId: newSessionId } = await signUp.create(
                {}
              );
              if (newSessionId && setActive) {
                await setActive({ session: newSessionId });
                navigation.navigate("NotesDashboardScreen");
              }
            } catch (_signUpError) {
              // Sign-up error handled silently
            }
          }
        }
      } else if (authType === "apple") {
        const result = await startAppleAuthFlow();
        const { createdSessionId, setActive } = result;

        if (createdSessionId && setActive) {
          await setActive({ session: createdSessionId });
          navigation.navigate("NotesDashboardScreen");
        }
      }
    } catch (err: any) {
      Alert.alert(
        "Authentication Error",
        `Failed to sign in with ${authType}. ${err.message || "Unknown error"}`
      );
    }
  };

  return (
    <LinearGradient
      colors={["#0a0a0f", "#12121a", "#0a0a0f"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      {/* Decorative gradient orbs */}
      <Stack
        position="absolute"
        top={-100}
        right={-100}
        width={300}
        height={300}
        borderRadius={150}
        backgroundColor="$primary"
        opacity={0.1}
      />
      <Stack
        position="absolute"
        bottom={-50}
        left={-100}
        width={250}
        height={250}
        borderRadius={125}
        backgroundColor="$secondary"
        opacity={0.08}
      />

      <YStack flex={1} justifyContent="center" paddingHorizontal="$large">
        <AnimatedStack entering={FadeInUp.duration(800).delay(100)}>
          <Animated.View style={floatingStyle}>
            <YStack alignItems="center" marginBottom="$xlarge">
              <Stack
                width={80}
                height={80}
                borderRadius={20}
                overflow="hidden"
                backgroundColor="$surface"
                justifyContent="center"
                alignItems="center"
                borderWidth={1}
                borderColor="$glassBorder"
              >
                <Image
                  source={require("../assets/icons/logo.png")}
                  style={{ width: 60, height: 60, borderRadius: 12 }}
                  resizeMode="contain"
                />
              </Stack>
            </YStack>
          </Animated.View>
        </AnimatedStack>

        <AnimatedYStack entering={FadeInDown.duration(800).delay(200)}>
          <GlassCard>
            <H1
              fontSize={28}
              fontWeight="700"
              color="$text"
              textAlign="center"
              marginBottom="$small"
            >
              Welcome Back
            </H1>
            <Paragraph
              fontSize={16}
              color="$textMuted"
              textAlign="center"
              marginBottom="$xlarge"
            >
              Sign in to continue to your notes
            </Paragraph>

            <YStack width="100%" gap="$medium">
              <OAuthButton
                onPress={() => onPress("google")}
                icon={<Chrome size={22} color="#fff" />}
              >
                <Text fontSize={16} fontWeight="600" color="$text">
                  Continue with Google
                </Text>
              </OAuthButton>

              <OAuthButton
                onPress={() => onPress("apple")}
                icon={<Apple size={22} color="#fff" />}
              >
                <Text fontSize={16} fontWeight="600" color="$text">
                  Continue with Apple
                </Text>
              </OAuthButton>
            </YStack>

            <XStack
              alignItems="center"
              marginVertical="$large"
              width="100%"
              gap="$medium"
            >
              <Separator flex={1} backgroundColor="$glassBorder" />
              <Text fontSize={13} color="$textSubtle">
                Secure authentication
              </Text>
              <Separator flex={1} backgroundColor="$glassBorder" />
            </XStack>

            <Paragraph fontSize={13} color="$textSubtle" textAlign="center">
              By continuing, you agree to our Terms of Service and Privacy
              Policy
            </Paragraph>
          </GlassCard>
        </AnimatedYStack>

        <AnimatedStack entering={FadeInDown.duration(800).delay(400)}>
          <YStack alignItems="center" marginTop="$xlarge">
            <Paragraph fontSize={14} color="$textMuted">
              Don't have an account?{" "}
              <Text color="$primary" fontWeight="600">
                Sign up above
              </Text>
            </Paragraph>
          </YStack>
        </AnimatedStack>
      </YStack>
    </LinearGradient>
  );
};

export default LoginScreen;
