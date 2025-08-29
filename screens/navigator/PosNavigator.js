import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "../Home";
import POS from "../POS";
import Summary from "../POS/Summary";
import SalesDetail from "../Profile/SalesDetail";

const Stack = createNativeStackNavigator();

const PosNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="POS" component={POS} options={{headerShown: false}} />
            <Stack.Screen name="SalesDetailPOS" component={SalesDetail} options={{headerShown: false}} />
            <Stack.Screen name="Summary" component={Summary} options={{
                headerTitle: "Ringkasan",
                headerBackButtonDisplayMode: "minimal"
            }} />
        </Stack.Navigator>
    )
}

export default PosNavigator;