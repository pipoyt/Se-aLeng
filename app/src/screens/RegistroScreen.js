import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import TextField from '../components/TextField';
import Button from '../components/Button';
import { colors, radius, shadow } from '../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SECCIONES = [
  {
    icon: 'document-text-outline',
    titulo: 'Qué datos guardamos',
    texto:
      'Tu nombre, tu correo electrónico y tu contraseña, además de tus favoritos y tu progreso dentro de la app. No pedimos datos sensibles, bancarios ni de ubicación.',
  },
  {
    icon: 'flag-outline',
    titulo: 'Para qué los usamos',
    texto:
      'Únicamente para crear tu cuenta, reconocerte cuando inicies sesión y conservar tus favoritos y tu avance. No los usamos para publicidad, perfiles ni estadísticas.',
  },
  {
    icon: 'phone-portrait-outline',
    titulo: 'Dónde se guardan',
    texto:
      'Toda tu información se almacena únicamente dentro de este dispositivo. No se envía a servidores externos ni a la nube.',
  },
  {
    icon: 'people-outline',
    titulo: 'Con quién los compartimos',
    texto:
      'Con nadie. Tus datos no se venden, no se ceden y no se comparten con terceros bajo ninguna circunstancia.',
  },
  {
    icon: 'shield-checkmark-outline',
    titulo: 'Cómo los protegemos',
    texto:
      'Tu contraseña es solo para acceder a tu cuenta y nunca se muestra en pantalla. Como los datos viven en tu dispositivo, te recomendamos mantenerlo protegido con bloqueo de pantalla.',
  },
  {
    icon: 'hand-left-outline',
    titulo: 'Tus derechos',
    texto:
      'Puedes consultar, corregir o eliminar tus datos cuando quieras. Para borrarlos por completo, elimina los datos de la app desde los ajustes de tu dispositivo o desinstálala. También puedes dejar de usar la app en cualquier momento.',
  },
  {
    icon: 'refresh-outline',
    titulo: 'Cambios a este aviso',
    texto:
      'Si en el futuro cambia la forma en que tratamos tus datos, te lo haremos saber dentro de la app antes de aplicar los cambios.',
  },
];

/**
 * Registro local con correo y contraseña (sin verificación por correo).
 * Toda cuenta nueva empieza con rol "usuario"; un superusuario puede subirla a admin.
 * Al entrar muestra un aviso de privacidad completo; hay que leerlo hasta el final
 * y marcar "He leído el aviso" para continuar.
 */
export default function RegistroScreen({ navigation }) {
  const { registro } = useAuth();
  const [form, setForm] = useState({ nombre: '', correo: '', password: '', confirmar: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [avisoVisible, setAvisoVisible] = useState(true);
  const [llegoAlFinal, setLlegoAlFinal] = useState(false);
  const [leido, setLeido] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const validar = () => {
    const e = {};
    if (form.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre';
    if (!EMAIL_RE.test(form.correo.trim())) e.correo = 'Correo no válido';
    if (form.password.length < 8) e.password = 'Mínimo 8 caracteres';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) e.password = 'Debe incluir letras y números';
    if (form.confirmar !== form.password) e.confirmar = 'Las contraseñas no coinciden';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const crear = async () => {
    if (!validar()) return;
    setError(null);
    setLoading(true);
    try {
      await registro(form.nombre, form.correo, form.password);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  const onScrollAviso = ({ nativeEvent }) => {
    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 24) {
      setLlegoAlFinal(true);
    }
  };

  return (
    <View style={styles.bg}>
      <StatusBar style="light" />

      <Modal visible={avisoVisible} transparent animationType="fade" onRequestClose={() => navigation.goBack()}>
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <View style={styles.header}>
              <View style={styles.headerIconWrap}>
                <Ionicons name="lock-closed" size={28} color={colors.primary} />
              </View>
              <Text style={styles.modalTitle}>Aviso de privacidad</Text>
              <Text style={styles.modalSub}>Tu privacidad es lo primero. Léelo con calma, es cortito.</Text>
            </View>

            <ScrollView
              style={styles.avisoScroll}
              contentContainerStyle={{ paddingBottom: 6 }}
              showsVerticalScrollIndicator
              onScroll={onScrollAviso}
              scrollEventThrottle={50}
            >
              <View style={styles.destacado}>
                <Text style={styles.destacadoTitulo}>En resumen</Text>
                <Text style={styles.destacadoTexto}>
                  Tus datos se quedan en tu dispositivo y no se comparten con nadie.
                </Text>
              </View>

              {SECCIONES.map((s) => (
                <View key={s.titulo} style={styles.seccion}>
                  <View style={styles.seccionIconWrap}>
                    <Ionicons name={s.icon} size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.seccionTitulo}>{s.titulo}</Text>
                    <Text style={styles.seccionTexto}>{s.texto}</Text>
                  </View>
                </View>
              ))}

              <Text style={styles.fin}>Al continuar confirmas que entendiste cómo tratamos tus datos.</Text>
            </ScrollView>

            {!llegoAlFinal ? (
              <View style={styles.hintRow}>
                <Ionicons name="arrow-down-circle-outline" size={16} color={colors.muted} />
                <Text style={styles.hint}>Desplázate hasta el final para continuar</Text>
              </View>
            ) : null}

            <Pressable
              style={[styles.checkRow, !llegoAlFinal && styles.off]}
              disabled={!llegoAlFinal}
              onPress={() => setLeido((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: leido, disabled: !llegoAlFinal }}
            >
              <View style={[styles.checkbox, leido && styles.checkboxOn]}>
                {leido ? <Ionicons name="checkmark" size={18} color="#fff" /> : null}
              </View>
              <Text style={styles.checkText}>He leído el aviso de privacidad</Text>
            </Pressable>

            <Pressable
              style={[styles.continuar, !leido && styles.off]}
              disabled={!leido}
              onPress={() => setAvisoVisible(false)}
              accessibilityRole="button"
              accessibilityState={{ disabled: !leido }}
            >
              <Text style={styles.continuarText}>Continuar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Text style={styles.brand}>Crea tu cuenta</Text>
            <Text style={styles.tag}>Guarda tus favoritos y tu progreso en este dispositivo</Text>
            <View style={styles.card}>
              <TextField label="Nombre" value={form.nombre} onChangeText={set('nombre')} placeholder="Ej. Ana López" error={errors.nombre} autoComplete="name" />
              <TextField
                label="Correo"
                value={form.correo}
                onChangeText={set('correo')}
                placeholder="tu@correo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.correo}
              />
              <TextField
                label="Contraseña"
                value={form.password}
                onChangeText={set('password')}
                placeholder="Mínimo 8, con letras y números"
                secure
                autoCapitalize="none"
                error={errors.password}
              />
              <TextField
                label="Confirmar contraseña"
                value={form.confirmar}
                onChangeText={set('confirmar')}
                placeholder="Repite la contraseña"
                secure
                autoCapitalize="none"
                error={errors.confirmar}
                onSubmitEditing={crear}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Button title="Crear cuenta" onPress={crear} loading={loading} />
              <Pressable onPress={() => navigation.goBack()} style={styles.link} accessibilityRole="link">
                <Text style={styles.linkText}>
                  ¿Ya tienes cuenta? <Text style={{ color: colors.primary, fontWeight: '800' }}>Inicia sesión</Text>
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  brand: { fontSize: 28, fontWeight: '800', color: colors.white, textAlign: 'center' },
  tag: { fontSize: 14, color: '#E4E0FF', textAlign: 'center', marginTop: 6, marginBottom: 20 },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', backgroundColor: colors.card, borderRadius: radius.lg + 4, padding: 22, ...shadow },
  error: { color: colors.danger, marginBottom: 12, fontWeight: '600' },
  link: { alignItems: 'center', marginTop: 16 },
  linkText: { color: colors.muted, fontSize: 14 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 400, maxHeight: '92%', backgroundColor: colors.card, borderRadius: radius.lg + 4, padding: 20 },
  header: { alignItems: 'center', marginBottom: 12 },
  headerIconWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#F4F3FF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 21, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  modalSub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 4 },

  avisoScroll: { flexGrow: 0, maxHeight: 330, marginBottom: 10 },
  destacado: { backgroundColor: '#F4F3FF', borderRadius: 12, padding: 14, marginBottom: 14, borderLeftWidth: 4, borderLeftColor: colors.primary },
  destacadoTitulo: { fontSize: 12, fontWeight: '800', color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  destacadoTexto: { fontSize: 14, lineHeight: 20, color: colors.muted, fontWeight: '600' },

  seccion: { flexDirection: 'row', marginBottom: 14 },
  seccionIconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F4F3FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  seccionTitulo: { fontSize: 14, fontWeight: '800', color: colors.primary, marginBottom: 2 },
  seccionTexto: { fontSize: 13, lineHeight: 19, color: colors.muted },
  fin: { fontSize: 12, fontStyle: 'italic', color: colors.muted, textAlign: 'center', marginTop: 4, marginBottom: 4 },

  hintRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  hint: { fontSize: 12, color: colors.muted, marginLeft: 6 },

  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  checkboxOn: { backgroundColor: colors.primary },
  checkText: { flex: 1, fontSize: 14, color: colors.muted },

  continuar: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  continuarText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  off: { opacity: 0.4 },
});