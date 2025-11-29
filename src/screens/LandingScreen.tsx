import React from "react";
import { ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Sparkles, TrendingUp, AlertTriangle, Shield } from "lucide-react-native";
import { colors, radius, spacing } from "../theme";
import { Button, Card } from "../components/common";
import type { RootStackParamList } from "../../App";
import type { NavigationProp } from "@react-navigation/native";

const Highlight = ({
  icon,
  title,
  copy,
}: {
  icon: React.ReactNode;
  title: string;
  copy: string;
}) => (
  <Card style={{ flex: 1, minWidth: 220 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
      {icon}
      <Text style={{ color: colors.text, fontWeight: "700", fontSize: 16 }}>{title}</Text>
    </View>
    <Text style={{ color: colors.muted, marginTop: spacing.xs }}>{copy}</Text>
  </Card>
);

const Bullet = ({ text }: { text: string }) => (
  <View style={{ flexDirection: "row", alignItems: "flex-start", gap: spacing.xs }}>
    <Text style={{ color: colors.accent, fontWeight: "700" }}>•</Text>
    <Text style={{ color: colors.text, flex: 1 }}>{text}</Text>
  </View>
);

const LandingScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          padding: spacing.lg,
          borderWidth: 1,
          borderColor: colors.border,
          gap: spacing.sm,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Sparkles color={colors.primary} size={24} />
          <Text style={{ color: colors.text, fontSize: 28, fontWeight: "800" }}>
            Your Money Should Feel Safe — Even When Your Income Doesn’t
          </Text>
        </View>
        <Text style={{ color: colors.muted, fontSize: 16 }}>
          The world’s first AI that stabilizes your finances no matter how money comes in.
        </Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Button label="Get Started" onPress={() => navigation.navigate("Onboarding")} />
          <Button label="See the product" variant="outline" onPress={() => navigation.navigate("Onboarding")} />
        </View>
      </View>

      <Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: spacing.sm }}>Proof of the problem</Text>
        <Bullet text="64% of gig workers face bill anxiety every month." />
        <Bullet text="Freelancers lose 23% income due to bad planning." />
        <Bullet text="Salaried users overspend because budgets are too rigid." />
      </Card>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <Highlight
          icon={<TrendingUp color={colors.accent} size={20} />}
          title="Income Analyzer"
          copy="Understands volatility & predicts next payday."
        />
        <Highlight
          icon={<Shield color={colors.primary} size={20} />}
          title="Smart Budgets"
          copy="Adapts based on your lowest expected income."
        />
        <Highlight
          icon={<AlertTriangle color={colors.danger} size={20} />}
          title="Risk Alerts"
          copy="Stops debt + overspending before it happens."
        />
      </View>

      <Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: spacing.sm }}>Demo screens</Text>
        <Bullet text="Adaptive budget meter with cashflow volatility." />
        <Bullet text="Weekly stability score + coaching feed." />
        <Bullet text="SMS/Gmail categorization with merchant → category ML." />
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: spacing.sm }}>Adapts to every income type</Text>
        <Text style={{ color: colors.text }}>
          Salaried? Gig worker? Business owner? Student? Homemaker? Retiree? MoneyFlow AI learns your financial reality and stabilizes it.
        </Text>
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: spacing.sm }}>Security & compliance</Text>
        <Bullet text="Consent-driven data access." />
        <Bullet text="Bank-grade encryption. GDPR/RBI aligned." />
        <Bullet text="You’re always in control." />
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: spacing.sm }}>Pricing</Text>
        <Bullet text="Free forever for basic use." />
        <Bullet text="Premium unlocks: income smoothing wallet, automated savings allocation, smart credit + insurance advisor." />
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800" }}>Take control of your financial stability — today.</Text>
        <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm }}>
          <Button label="Get Started" onPress={() => navigation.navigate("Onboarding")} />
          <Button label="View dashboard demo" variant="outline" onPress={() => navigation.navigate("Onboarding")} />
        </View>
      </Card>
    </ScrollView>
  );
};

export default LandingScreen;
