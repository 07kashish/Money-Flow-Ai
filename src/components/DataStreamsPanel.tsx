import React from "react";
import { View, Text } from "react-native";
import { PlugZap, RefreshCcw, Loader2 } from "lucide-react-native";
import { DataStream } from "../types/financial";
import { Card, SectionHeader, Badge, Button } from "./common";
import { colors, radius, spacing } from "../theme";

interface Props {
  streams: DataStream[];
  onSync: (streamId: string) => void;
  onConnect: (streamId: string) => void;
  activeSync: string | null;
}

export const DataStreamsPanel = ({ streams, onSync, onConnect, activeSync }: Props) => (
  <Card>
    <SectionHeader title="Data Streams" subtitle="Connect and sync all sources to keep analytics fresh." />
    <View style={{ gap: spacing.sm }}>
      {streams.map((stream) => (
        <View
          key={stream.id}
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            padding: spacing.md,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
                <Text style={{ color: colors.text, fontWeight: "700" }}>{stream.name}</Text>
                <Badge
                  label={stream.status}
                  tone={
                    stream.status === "connected"
                      ? "success"
                      : stream.status === "syncing"
                        ? "info"
                        : stream.status === "error"
                          ? "danger"
                          : "warning"
                  }
                />
              </View>
              <Text style={{ color: colors.muted, marginTop: 4 }}>{stream.description}</Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
                Sync: {stream.frequency} | Reliability: {Math.round(stream.reliability * 100)}%
                {stream.lastSynced ? ` | Last ${stream.lastSynced.split("T")[0]}` : ""}
              </Text>
            </View>
            <View style={{ width: 140 }}>
              {stream.status === "connected" ? (
                <Button
                  label={activeSync === stream.id ? "Syncing..." : "Manual sync"}
                  icon={activeSync === stream.id ? <Loader2 color="#fff" size={16} /> : <RefreshCcw color="#fff" size={16} />}
                  onPress={() => onSync(stream.id)}
                  disabled={activeSync === stream.id}
                />
              ) : (
                <Button label="Reconnect" icon={<PlugZap color="#fff" size={16} />} onPress={() => onConnect(stream.id)} />
              )}
            </View>
          </View>
        </View>
      ))}
    </View>
  </Card>
);
