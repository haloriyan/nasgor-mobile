import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Text } from "ripal-ui";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";

const Splash = ({navigation, route}) => {
    useEffect(() => {
        const load = async () => {
            const token = await AsyncStorage.getItem('user_token');
            
            if (token === null) {
                navigation.navigate('Login');
            } else {
                axios.get(`${config.baseUrl}/api/user/auth`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
                .then(response => {
                    let res = response.data;
                    
                    if (res.user === null) {
                        navigation.replace('Login');
                    } else {
                        AsyncStorage.setItem('user_data', JSON.stringify(res.user)).then(() => {
                            navigation.replace('AppNavigator');
                        })
                    }
                })
                .catch(e => {
                    console.error(e);
                })
            }
        }

        load();
    }, []);
    return (
        <React.Fragment>
            <View style={styles.container}>
                <ActivityIndicator size={32} />
                <Text>Loading...</Text>
            </View>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        alignContent: 'center',
        gap: 20,
        flexGrow: 1,
    }
});

export default Splash;