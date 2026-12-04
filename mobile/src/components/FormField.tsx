import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, layout, type } from '../theme';
import { PixelIcon, type PixelIconName } from './PixelUI';

type Props = Pick<
  TextInputProps,
  'autoCapitalize' | 'keyboardType' | 'onSubmitEditing' | 'placeholder' |
  'returnKeyType' | 'secureTextEntry' | 'submitBehavior' | 'value' | 'onChangeText' | 'onBlur' | 'editable'
> & {
  label: string;
  icon: PixelIconName;
  error?: string;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};

export function FormField({ label, icon, inputRef, secureTextEntry, error, onBlur, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={type.label}>{label}</Text>
      <View style={[styles.control, focused && styles.focus, error && styles.invalid]}>
        <PixelIcon name={icon} color={colors.muted} />
        <TextInput
          {...inputProps}
          ref={inputRef}
          accessibilityLabel={label}
          autoComplete="off"
          autoCorrect={false}
          importantForAutofill="no"
          selectionColor={colors.accentSoft}
          placeholderTextColor={colors.muted}
          secureTextEntry={secureTextEntry && !visible}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={styles.input}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityHint={label}
            onPress={() => setVisible((wasVisible) => !wasVisible)}
            style={({ pressed }) => [styles.visibility, pressed && styles.pressed]}
          >
            <PixelIcon name={visible ? 'eyeOff' : 'eye'} color={colors.accentSoft} />
          </Pressable>
        )}
      </View>
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

export function ConsentField({ label, checked, disabled = false, onPress }: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      aria-checked={checked}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.consent, pressed && styles.pressed]}
    >
      <View style={[styles.checkbox, checked && styles.checked]}>
        {checked && <PixelIcon name="check" color={colors.white} />}
      </View>
      <Text style={[type.caption, styles.consentLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  control: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 12,
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: layout.controlRadius,
  },
  input: {
    ...type.body,
    flex: 1,
    minWidth: 0,
    minHeight: layout.touchTarget,
    paddingRight: 8,
    paddingVertical: 8,
  },
  focus: { borderColor: colors.accentSoft },
  invalid: { borderColor: colors.coral },
  error: { ...type.caption, color: colors.coral },
  visibility: {
    width: layout.touchTarget,
    minHeight: layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: layout.controlRadius,
  },
  pressed: { backgroundColor: colors.violetTint },
  consent: {
    minHeight: layout.touchTarget,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: layout.controlRadius,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.accentStrong, borderColor: colors.accentSoft },
  consentLabel: { flex: 1, color: colors.inkSoft },
});