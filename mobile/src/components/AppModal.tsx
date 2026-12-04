import React, { useEffect, useId } from 'react';
import {
  Modal,
  ModalProps,
  Platform,
  StyleSheet,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useApp } from '../context/AppContext';
import { usePhoneModalHost } from './PhonePreviewShell';

export interface AppModalProps {
  visible: boolean;
  onRequestClose?: () => void;
  transparent?: boolean;
  animationType?: ModalProps['animationType'];
  accessibilityViewIsModal?: boolean;
  children: React.ReactNode;
}

interface FramedModalContentProps {
  animationType: ModalProps['animationType'];
  transparent: boolean;
  accessibilityViewIsModal?: boolean;
  children: React.ReactNode;
}

function FramedModalContent({
  animationType,
  transparent,
  accessibilityViewIsModal,
  children,
}: FramedModalContentProps) {
  const { palette } = useApp();
  const reducedMotion = Boolean(useReducedMotion());
  const skipAnimation = reducedMotion || animationType === 'none';

  const opacity = useSharedValue(skipAnimation ? 1 : 0);
  const translateY = useSharedValue(
    skipAnimation ? 0 : animationType === 'slide' ? 28 : 0
  );

  useEffect(() => {
    if (skipAnimation) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }

    opacity.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
    if (animationType === 'slide') {
      translateY.value = withTiming(0, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [skipAnimation, animationType, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      accessibilityViewIsModal={accessibilityViewIsModal}
      style={[
        StyleSheet.absoluteFill,
        !transparent && { backgroundColor: palette.background },
        animatedStyle,
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function AppModal({
  visible,
  onRequestClose,
  transparent = false,
  animationType = 'none',
  accessibilityViewIsModal,
  children,
}: AppModalProps) {
  const modalId = useId();
  const { isFramed, setModal } = usePhoneModalHost();

  useEffect(() => {
    if (!isFramed || !visible) {
      setModal(modalId, null);
      return;
    }

    setModal(
      modalId,
      <FramedModalContent
        animationType={animationType}
        transparent={transparent}
        accessibilityViewIsModal={accessibilityViewIsModal}
      >
        {children}
      </FramedModalContent>
    );
  }, [
    isFramed,
    visible,
    modalId,
    setModal,
    animationType,
    transparent,
    accessibilityViewIsModal,
    children,
  ]);

  useEffect(() => {
    return () => {
      setModal(modalId, null);
    };
  }, [modalId, setModal]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !isFramed || !visible || !onRequestClose) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onRequestClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFramed, visible, onRequestClose]);

  if (isFramed) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent={transparent}
      animationType={animationType}
      accessibilityViewIsModal={accessibilityViewIsModal}
      onRequestClose={onRequestClose}
    >
      {children}
    </Modal>
  );
}
