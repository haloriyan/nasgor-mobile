import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import AppNavigator from "./screens";
import config from "./ripal-ui.config";
import AuthNavigator from "./screens/navigator/AuthNavigator";
import PosNavigator from "./screens/navigator/PosNavigator";

const Stack = createNativeStackNavigator();

const App = () => {
    return (
        <NavigationContainer theme={{
            ...DefaultTheme,
                colors: {
                    ...DefaultTheme.colors,
                    background: config.colors.background,
                },
            }}
        >
            <Stack.Navigator>
                <Stack.Screen name="AuthNavigator" component={AuthNavigator} options={{headerShown: false}} />
                <Stack.Screen name="AppNavigator" component={AppNavigator} options={{headerShown: false}} />
                <Stack.Screen name="PosNavigator" component={PosNavigator} options={{headerShown: false}} />
            </Stack.Navigator>
        </NavigationContainer>
    )
}

export default App;