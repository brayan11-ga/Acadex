import { useNavigation } from '@react-navigation/native';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type LayoutChangeEvent,
  type ScrollViewProps,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout } from '../theme';
import { NightAtmosphere } from './PixelUI';

type Props = {
  children: ReactNode;
  form?: boolean;
  refreshControl?: ScrollViewProps['refreshControl'];
};

export function Screen({ children, form = false, refreshControl }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const navigation = useNavigation();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const viewportHeight = useRef(0);
  const androidForm = form && Platform.OS === 'android';
  const iosForm = form && Platform.OS === 'ios';

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollY.current = nativeEvent.contentOffset.y;
  }

  function revealFocusedField() {
    const height = viewportHeight.current;
    if (!height || !navigation.isFocused()) return;

    const scroll = scrollRef.current;
    const content = scroll?.getInnerViewRef();
    const input = TextInput.State.currentlyFocusedInput();
    if (!scroll || !content || !input) return;

    input.measureLayout(content, (_x, y, _width, fieldHeight) => {
      if (
        viewportHeight.current !== height ||
        TextInput.State.currentlyFocusedInput() !== input ||
        !navigation.isFocused()
      ) return;

      const currentOffset = scrollY.current;
      const target = y < currentOffset
        ? Math.max(0, y - 8)
        : Math.max(currentOffset, y + fieldHeight + 8 - height);
      if (target !== currentOffset) scroll.scrollTo({ y: target, animated: true });
    });
  }

  function handleViewportLayout({ nativeEvent }: LayoutChangeEvent) {
    const previousHeight = viewportHeight.current;
    viewportHeight.current = nativeEvent.layout.height;
    if (viewportHeight.current < previousHeight) revealFocusedField();
  }

  return (
    <View style={styles.screen} onFocus={androidForm ? revealFocusedField : undefined}>
      {form && <NightAtmosphere />}
      <KeyboardAvoidingView
        style={styles.flex}
        enabled={androidForm || iosForm}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <ScrollView
          ref={scrollRef}
          refreshControl={refreshControl}
          contentContainerStyle={[
            screenContent,
            { paddingTop: top + 16, paddingBottom: 24 + (form ? bottom : 0) },
          ]}
          keyboardShouldPersistTaps={form ? 'handled' : 'never'}
          keyboardDismissMode={iosForm ? 'interactive' : 'none'}
          scrollsChildToFocus={!androidForm}
          onLayout={androidForm ? handleViewportLayout : undefined}
          onScroll={androidForm ? handleScroll : undefined}
          scrollEventThrottle={androidForm ? 16 : undefined}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
});

export const screenContent = StyleSheet.create({
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.gutter,
    gap: 20,
  },
}).content;
