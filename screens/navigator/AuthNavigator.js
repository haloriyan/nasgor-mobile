import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Login from "../Auth/Login";
import Splash from "../Auth/Splash";

const Stack = createNativeStackNavigator();

const AuthNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Splash" component={Splash} options={{headerShown: false}} />
            <Stack.Screen name="Login" component={Login} options={{headerShown: false}} />
        </Stack.Navigator>
    )
}

export default AuthNavigator;