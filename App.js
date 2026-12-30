import { advanceJobs } from './logic';
import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import seed from './seed.json';

const blue = '#173ecc',
  ink = '#142441',
  mint = '#83f5d2';
const key = 'mandado-gt:dispatch:1';
const packages = [
  ['Sobre', 'mail', 0],
  ['Caja', 'package', 7],
  ['Bolsa', 'shopping-bag', 4],
];
const stages = ['Pendiente', 'En camino', 'Entregado'];

function Route({ destination }) {
  const end = 238 + (destination % 4) * 19;
  return (
    <View style={s.map}>
      <Svg width="100%" height="100%" viewBox="0 0 348 150" preserveAspectRatio="xMidYMid slice">
        <Rect width="348" height="150" fill="#dce6fe" />
        <G rotation={-14} origin="170,75">
          <Rect x="66" y="16" width="61" height="51" rx="9" fill="#a1e7d4" />
          <Rect x="254" y="105" width="130" height="30" rx="9" fill="#a1e7d4" />
          {Array.from({ length: 15 }, (_, i) => (
            <Path
              key={i}
              d={'M' + (i * 31 - 28) + ' -80v350'}
              stroke="white"
              strokeWidth={i % 4 ? 3 : 7}
            />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <Path
              key={i}
              d={'M-50 ' + (i * 28 - 40) + 'h500'}
              stroke="white"
              strokeWidth={i % 3 ? 3 : 7}
            />
          ))}
        </G>
        <Path
          d={'M53 108 L136 88 L128 56 L' + end + ' 24'}
          fill="none"
          stroke={blue}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <Circle cx={53} cy={108} r={9} fill={mint} stroke={ink} strokeWidth={4} />
        <Circle cx={end} cy={24} r={9} fill={blue} stroke="white" strokeWidth={4} />
      </Svg>
      <Text style={[s.pin, { left: 12, bottom: 10 }]}>Salida · Zona 4</Text>
      <Text
        numberOfLines={1}
        style={[s.pin, { right: 10, top: 39, maxWidth: '52%', backgroundColor: blue }]}
      >
        {seed[destination].zone}
      </Text>
    </View>
  );
}

export default function App() {
  const [dest, choose] = useState(0);
  const [parcel, pack] = useState(0);
  const [jobs, setJobs] = useState(null);
  const [history, show] = useState(false);
  const [error, setError] = useState(false);
  const [expanded, toggle] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((v) => setJobs(JSON.parse(v) || []))
      .catch(() => {
        setError(true);
        setJobs([]);
      });
  }, []);
  function save(next) {
    setJobs(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => setError(true));
  }
  const current = seed[dest],
    total = current.price + packages[parcel][2];
  function create() {
    if (!jobs) return;
    save([{ id: jobs.length + 1, ...current, parcel: packages[parcel][0], total, stage: 0 }, ...jobs]);
    show(true);
  }
  function advance(id) {
    save(advanceJobs(jobs, id));
  }
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        <StatusBar barStyle="dark-content" />
        <View style={s.shell}>
          <View style={[s.between, { paddingVertical: 16 }]}>
            <View style={[s.row, { gap: 8 }]}>
              <View style={s.mark}>
                <Feather name="send" color={mint} size={20} />
              </View>
              <Text style={s.logo}>mandado</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              testID="switch"
              onPress={() => {
                show(!history);
                toggle(false);
              }}
              style={s.link}
            >
              <Feather name={history ? 'plus' : 'layers'} size={16} color={blue} />
              <Text style={s.linkText}>
                {history ? 'Nuevo envío' : 'Envíos (' + (jobs?.length || 0) + ')'}
              </Text>
            </Pressable>
          </View>
          {error && <Text style={{ color: '#982440' }}>No se pudo acceder al historial local.</Text>}
          <ScrollView
            key={String(history)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 30 }}
          >
            {history ? (
              <>
                <Text style={s.title}>Mis envíos</Text>
                <Text style={s.note}>Registro local de prueba · Sin mensajero real</Text>
                {jobs?.length === 0 && (
                  <Text style={{ ...s.head, marginTop: 24 }}>Creá un envío para ver su estado.</Text>
                )}
                {jobs?.map((j) => (
                  <View key={j.id} style={s.job}>
                    <View style={s.between}>
                      <Text style={s.linkText}>
                        M-{String(j.id).padStart(3, '0')} · {j.parcel}
                      </Text>
                      <Text style={s.head}>Q{j.total}</Text>
                    </View>
                    <Text style={[s.head, { marginTop: 15 }]}>{j.name}</Text>
                    <Text style={s.note}>Zona 4 → {j.zone}</Text>
                    <View style={[s.row, { gap: 5, marginVertical: 20 }]}>
                      {stages.map((name, i) => (
                        <View key={name} style={{ flex: 1, gap: 8 }}>
                          <View
                            style={{
                              height: 5,
                              borderRadius: 3,
                              backgroundColor: i <= j.stage ? blue : '#d1dbed',
                            }}
                          />
                          <Text
                            style={{
                              fontSize: 12,
                              color: i <= j.stage ? blue : '#506582',
                              fontWeight: '600',
                            }}
                          >
                            {name}
                          </Text>
                        </View>
                      ))}
                    </View>
                    {j.stage < 2 ? (
                      <Pressable
                        accessibilityRole="button"
                        testID={'advance-' + j.id}
                        onPress={() => advance(j.id)}
                        style={s.cta}
                      >
                        <Text style={s.action}>
                          {j.stage ? 'Marcar entregado' : 'Iniciar recorrido'}
                        </Text>
                      </Pressable>
                    ) : (
                      <View
                        style={[s.row, { gap: 9, padding: 15, borderRadius: 14, backgroundColor: mint }]}
                      >
                        <Feather name="check-circle" size={20} color={ink} />
                        <Text style={s.head}>Entrega completada</Text>
                      </View>
                    )}
                  </View>
                ))}
              </>
            ) : (
              <>
                <Route destination={dest} />
                <Text style={s.title}>¿A dónde va?</Text>
                <Pressable
                  accessibilityRole="button"
                  testID="destinations"
                  onPress={() => toggle(!expanded)}
                  style={s.selection}
                >
                  <Feather name="map-pin" color={blue} size={22} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.head}>{current.name}</Text>
                    <Text style={s.note}>
                      {current.zone} · {current.detail}
                    </Text>
                  </View>
                  <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={21} color={blue} />
                </Pressable>
                {expanded &&
                  seed.map((v, i) => (
                    <Pressable
                      accessibilityRole="button"
                      testID={'destination-' + i}
                      key={i}
                      style={[s.between, s.option]}
                      onPress={() => {
                        choose(i);
                        toggle(false);
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={s.head}>{v.name}</Text>
                        <Text style={s.note}>{v.zone}</Text>
                      </View>
                      <Text style={s.linkText}>Q{v.price}</Text>
                    </Pressable>
                  ))}
                <Text style={[s.head, { marginVertical: 14 }]}>Tipo de paquete</Text>
                <View style={[s.row, { gap: 10 }]}>
                  {packages.map(([label, icon, fee], i) => (
                    <Pressable
                      key={label}
                      accessibilityRole="button"
                      testID={'parcel-' + i}
                      onPress={() => pack(i)}
                      style={[
                        s.parcel,
                        parcel === i && { borderColor: blue, backgroundColor: '#eef2ff' },
                      ]}
                    >
                      <Feather name={icon} color={parcel === i ? blue : ink} size={22} />
                      <Text style={{ fontWeight: '700', color: ink }}>{label}</Text>
                      <Text style={s.note}>{fee ? '+ Q' + fee : 'Incluido'}</Text>
                    </Pressable>
                  ))}
                </View>
                <View style={[s.between, { marginVertical: 17 }]}>
                  <View>
                    <Text style={s.head}>Total estimado</Text>
                    <Text style={s.note}>Tarifa base de Q{current.price}</Text>
                  </View>
                  <Text style={{ color: ink, fontSize: 32, fontWeight: '800' }}>Q{total}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  disabled={!jobs}
                  testID="create"
                  style={s.cta}
                  onPress={create}
                >
                  <Text style={s.action}>Registrar envío</Text>
                </Pressable>
                <Text style={[s.note, { marginTop: 10, textAlign: 'center' }]}>
                  Demo local · Ruta y tarifas ilustrativas
                </Text>
              </>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  shell: { flex: 1, width: '100%', maxWidth: 500, alignSelf: 'center', paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mark: { padding: 8, backgroundColor: blue, borderRadius: 12 },
  logo: { color: ink, fontSize: 24, fontWeight: '900', letterSpacing: -1.4 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#edf2ff',
    borderRadius: 20,
    paddingHorizontal: 12,
    minHeight: 40,
  },
  linkText: { fontSize: 14, fontWeight: '700', color: blue },
  title: {
    fontSize: 29,
    fontWeight: '800',
    color: ink,
    letterSpacing: -1,
    marginTop: 17,
    marginBottom: 12,
  },
  head: { fontSize: 17, fontWeight: '700', color: ink },
  note: { fontSize: 13, lineHeight: 18, color: '#4f627e' },
  map: { height: 150, overflow: 'hidden', borderRadius: 19 },
  pin: {
    position: 'absolute',
    backgroundColor: ink,
    color: 'white',
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 12,
    fontWeight: '600',
    borderRadius: 9,
    overflow: 'hidden',
  },
  selection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#c8d4e7',
  },
  parcel: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#dbe3ef',
    borderRadius: 14,
  },
  cta: {
    backgroundColor: blue,
    minHeight: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: { fontSize: 17, fontWeight: '700', color: 'white' },
  job: { backgroundColor: '#f1f5fc', padding: 17, borderRadius: 20, marginTop: 19 },
  option: { borderBottomWidth: 1, borderColor: '#d9e1ed', paddingVertical: 11, paddingHorizontal: 12 },
});
