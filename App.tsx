import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
  Pressable,
  StyleSheet,
  Share,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { empty, steps, parse, summary, report } from "./model";
import type { Row } from "./model";
const key = "field-round-v1";
let writes = Promise.resolve();
export default function App() {
  const [rows, set] = useState(empty),
    [loaded, load] = useState(false),
    [error, fail] = useState(""),
    [reset, ask] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((x) => {
        if (x) set(parse(x));
        load(true);
      })
      .catch(() => fail("Не удалось прочитать черновик. Проверьте хранилище."));
  }, []);
  function update(next: Row[]) {
    set(next);
    ask(false);
    writes = writes
      .then(() => AsyncStorage.setItem(key, JSON.stringify(next)))
      .then(() => fail(""))
      .catch(() => fail("Черновик не сохранён"));
  }
  const s = summary(rows);
  if (!loaded)
    return (
      <SafeAreaView>
        <View style={styles.wrap}>
          <Text>{error || "Открываем черновик…"}</Text>
          {!!error && (
            <Pressable
              style={styles.card}
              onPress={() => {
                if (!reset) {
                  ask(true);
                  return;
                }
                AsyncStorage.removeItem(key)
                  .then(() => {
                    fail("");
                    ask(false);
                    load(true);
                  })
                  .catch(() => fail("Не удалось очистить хранилище"));
              }}
            >
              <Text style={styles.label}>
                {reset
                  ? "Подтвердить удаление повреждённого черновика"
                  : "Сбросить черновик"}
              </Text>
            </Pressable>
          )}
          {reset && (
            <Pressable onPress={() => ask(false)}>
              <Text style={styles.label}>Отмена</Text>
            </Pressable>
          )}
        </View>
      </SafeAreaView>
    );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f0f3f5" }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.wrap}
      >
        <Text style={{ letterSpacing: 2, color: "#0a655f", fontWeight: "700" }}>
          FIELD ROUND / ОСМОТР
        </Text>
        <Text
          style={{
            fontWeight: "800",
            fontSize: 29,
            color: "#102f3a",
            marginVertical: 14,
          }}
        >
          Приёмка планшета
        </Text>
        <View style={styles.hero}>
          <Text style={{ color: "white", fontSize: 17, fontWeight: "600" }}>
            Проверено {s.done} из {steps.length}　 ·　Замечаний {s.issues}
          </Text>
          <View
            style={{
              marginTop: 16,
              height: 7,
              borderRadius: 6,
              backgroundColor: "#467674",
            }}
          >
            <View
              style={{
                height: 7,
                borderRadius: 6,
                backgroundColor: "#adf3c8",
                width: `${(s.done * 100) / steps.length}%`,
              }}
            />
          </View>
        </View>
        {rows.map((r, i) => {
          function change(p: Partial<Row>) {
            update(rows.map((x, j) => (j === i ? { ...x, ...p } : x)));
          }
          return (
            <View style={styles.card} key={i}>
              <Text
                style={{ fontSize: 17, fontWeight: "600", color: "#142f3b" }}
              >
                {steps[i]}
              </Text>
              <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
                {(["ok", "issue"] as const).map((v) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: r.value === v }}
                    key={v}
                    onPress={() =>
                      change({ value: r.value === v ? "pending" : v })
                    }
                    style={[
                      styles.btn,
                      {
                        backgroundColor:
                          r.value === v
                            ? v === "ok"
                              ? "#c7f4df"
                              : "#ffdabb"
                            : "#edf1f4",
                      },
                    ]}
                  >
                    <Text style={styles.label}>
                      {v === "ok" ? "В порядке" : "Есть дефект"}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {r.value === "issue" && (
                <TextInput
                  maxLength={2000}
                  placeholder="Опишите дефект"
                  style={{
                    marginTop: 10,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: "#d2dae0",
                    borderRadius: 8,
                  }}
                  value={r.note}
                  onChangeText={(note) => change({ note })}
                />
              )}
            </View>
          );
        })}
        {!!error && <Text>{error}</Text>}
        {s.ready ? (
          Platform.OS === "web" ? (
            <Text selectable style={styles.card}>
              {report(rows)}
            </Text>
          ) : (
            <Pressable
              style={styles.btn}
              onPress={() =>
                Share.share({ message: report(rows) }).catch(() =>
                  fail("Не удалось отправить отчёт"),
                )
              }
            >
              <Text style={styles.label}>Поделиться отчётом</Text>
            </Pressable>
          )
        ) : (
          <Text>Проверьте все пункты и опишите дефекты.</Text>
        )}
        <Pressable
          style={styles.btn}
          onPress={() => (reset ? update(empty()) : ask(true))}
        >
          <Text style={styles.label}>
            {reset ? "Удалить черновик и начать заново?" : "Новый осмотр"}
          </Text>
        </Pressable>
        {reset && (
          <Pressable onPress={() => ask(false)}>
            <Text style={styles.label}>Отмена</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  wrap: {
    maxWidth: 550,
    alignSelf: "center",
    width: "100%",
    padding: 18,
    paddingTop: 42,
    gap: 9,
    paddingBottom: 60,
  },
  hero: {
    padding: 22,
    backgroundColor: "#0b514d",
    borderRadius: 18,
    marginBottom: 8,
  },
  card: { padding: 16, borderRadius: 15, backgroundColor: "white" },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#d8e6e8",
  },
  label: { textAlign: "center", fontWeight: "600", color: "#194247" },
});
