import axios from "axios";
import AsyncStorage from "./AsyncStorage";
import config from "../ripal-ui.config";

export default async function refreshUserData(reactNavigation = null) {
    const token = await AsyncStorage.getItem('user_token');
    console.log('initiating refresh with token : ', token);

    let isAuthenticated = true;
    
    if (token === null) {
        isAuthenticated = false;
    }

    const response = await axios.get(`${config.baseUrl}/api/user/auth`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    let res = response.data;
    console.log(res);
    
    
    if (res.user === null) {
        isAuthenticated = false;
    } else {
        // AsyncStorage.setItem('user_data', JSON.stringify(res.user)).then(() => {
        //     navigation.navigate('AppNavigator');
        // });
        await AsyncStorage.setItem('user_data', JSON.stringify(res.user));
    }
    

    if (!isAuthenticated && reactNavigation !== null) {
        reactNavigation.replace('Login');
    }

    return res.user;
}