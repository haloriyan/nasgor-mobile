import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "../Home";

const Stack = createNativeStackNavigator();

const HomeNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Home" component={Home} options={{headerShown: false}} />
        </Stack.Navigator>
    )
}

export default HomeNavigator;