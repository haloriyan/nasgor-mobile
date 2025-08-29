// BottomSheet.jsx
import React, { useEffect, useRef, useState } from "react";
import {
    Animated, ScrollView, StyleSheet, TouchableWithoutFeedback, Platform, Pressable,
    KeyboardAvoidingView,
    Keyboard,
} from "react-native";

const OFFSCREEN = 1500;
const CLOSE_THRESHOLD = -100;

const BottomSheet = ({ onClose = null, children }) => {
    const [isClosing, setClosing] = useState(false);

    const translateY = useRef(new Animated.Value(OFFSCREEN)).current;
    const keyboardShowEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const keyboardHideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const backdropOpacity = translateY.interpolate({
        inputRange: [0, 300],
        outputRange: [0.4, 0],
        extrapolate: "clamp",
    });

    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener(keyboardShowEvent, event => {
            let keyboardHeight = event.endCoordinates.height - 81;
            
            Animated.timing(translateY, {
                toValue: -keyboardHeight,
                duration: 300,
                useNativeDriver: true,
            }).start();
        });
        const keyboardDidHideListener = Keyboard.addListener(keyboardHideEvent, event => {
            Animated.timing(translateY, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        });

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        }
    }, []);

    useEffect(() => {
        translateY.setValue(OFFSCREEN);
        Animated.timing(translateY, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start();

        setClosing(false);
    }, []);

    // animate out when isClosing turns true
    useEffect(() => {
        if (!isClosing) return;

            Animated.timing(translateY, {
                toValue: OFFSCREEN,
                duration: 300,
                useNativeDriver: true,
            }).start(() => {
            // after closing animation: tell parent to remove this component
            if (typeof onClose === "function") {
                onClose();
            }
            // just in case it's not unmounted immediately, reset state/value
            setClosing(false);
            translateY.setValue(OFFSCREEN);
        });
    }, [isClosing]);

    // handle backdrop press
    const handleBackdropPress = () => {
        
        if (!isClosing) {
            setClosing(true);
        };
    };

    return (
        <Pressable style={styles.wrapper} pointerEvents="box-none" onPress={handleBackdropPress}>
            {/* Animated backdrop */}
            <TouchableWithoutFeedback onPress={handleBackdropPress}>
                <Animated.View
                    style={[
                        styles.backdrop,
                        { opacity: backdropOpacity },
                    ]}
                />
            </TouchableWithoutFeedback>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0} // tweak if needed
                style={{ flex: 1, justifyContent: "flex-end" }}
            >
                <Animated.View
                    style={[
                        styles.container_outer,
                        { transform: [
                            { translateY },
                        ] },
                    ]}
                >
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', borderRadius: 12 }}
                        scrollEventThrottle={16}
                        // allow bigger overscroll on Android/iOS
                        bounces={true}
                        overScrollMode={Platform.OS === "android" ? "always" : undefined}
                        onScroll={(event) => {
                            const pos = event.nativeEvent.contentOffset.y;
                            // if user pulls down far enough, start closing
                            if (pos < CLOSE_THRESHOLD && !isClosing) {
                                setClosing(true);
                            }
                        }}
                    >
                        <Pressable style={styles.container}>
                            {children}
                        </Pressable>
                    </ScrollView>
                </Animated.View>
            </KeyboardAvoidingView>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 999,
        justifyContent: "flex-end",
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "#000",
    },
    container_outer: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        top: 0,
        paddingTop: 90, // same as your earlier paddingTop
        justifyContent: "flex-end",
        alignContent: "flex-end",
    },
    container: {
        backgroundColor: "#fff",
        padding: 20,
        paddingVertical: 30,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },
});

export default BottomSheet;