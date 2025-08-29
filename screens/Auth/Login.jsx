import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Button, Input, Text } from "ripal-ui";
import config from "../../ripal-ui.config";
import axios from "axios";
import AsyncStorage from "../../lib/AsyncStorage";

const Login = ({navigation, route}) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoggingIn, setLoggingIn] = useState(false);
    const [canSubmit, setCanSubmit] = useState(false);
    const [hidePassword, setHidePassword] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (email !== "" && password !== "") {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    }, [email, password]);

    useEffect(() => {
        if (errorMessage !== "") {
            let to = setTimeout(() => setErrorMessage(''), 5000);
            return () => clearTimeout(to);
        }
    }, [errorMessage]);

    const doLogin = () => {
        if (canSubmit && !isLoggingIn) {
            setLoggingIn(true);
            
            axios.post(`${config.baseUrl}/api/user/login`, {
                email, password,
            })
            .then(response => {
                let res = response.data;

                if (res.status === 200) {
                    AsyncStorage.setItem('user_data', JSON.stringify(res.user));
                    AsyncStorage.setItem('user_token', res.token);
                    navigation.replace('AppNavigator');
                } else {
                    setErrorMessage(res.message);
                }
            })
            .catch(err => {
                console.error(err);
                
            })
            .finally(() => setLoggingIn(false));
        }
    }
    
    return (
        <React.Fragment>
            <KeyboardAwareScrollView contentContainerStyle={styles.container}>
                <Text size={24} weight="700Bold" color={config.colors.slate[700]}>Login</Text>
                <Input label={'Username'} value={email} onChangeText={e => setEmail(e)} />
                <Input label={'Password'} value={password} onChangeText={e => setPassword(e)} secureTextEntry={hidePassword} right={
                    <Pressable onPress={() => setHidePassword(!hidePassword)}>
                        <Text size={11} weight="600SemiBold" color={config.colors.primary}>{hidePassword ? 'Lihat' : 'Tutup'}</Text>
                    </Pressable>
                } />
                
                {
                    errorMessage !== "" &&
                    <View style={{
                        ...styles.card,
                        backgroundColor: config.colors.red[100]
                    }}>
                        <Text size={12} weight="500Medium" color={config.colors.red[500]}>{errorMessage}</Text>
                    </View>
                }
                <View>
                    <Button style={{
                    opacity: (canSubmit && !isLoggingIn) ? 1 : 0.6,
                    marginTop: 20,
                }} onPress={doLogin}>
                    {
                        isLoggingIn ? <ActivityIndicator />
                        :
                        <Text weight="600SemiBold" color="#fff">Login</Text>
                    }
                </Button>
                </View>
            </KeyboardAwareScrollView>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingTop: 60,
        flexGrow: 1,
        justifyContent: 'center',
        gap: 20,
    },
    card: {
        padding: 10,
        borderRadius: 12,
    }
});

export default Login;