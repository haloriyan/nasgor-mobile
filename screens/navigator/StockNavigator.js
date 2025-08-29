import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Stock from "../Stock";
import DetailMovement from "../Stock/Detail";
import Sales from "../Profile/Sales";
import SalesDetail from "../Profile/SalesDetail";

const Stack = createNativeStackNavigator();

const StockNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Sales" component={Sales} options={{headerShown: false}} />
            <Stack.Screen name="SalesDetail" component={SalesDetail} options={{headerShown: false}} />

            <Stack.Screen name="Stock" component={Stock} options={{headerShown: false}} />
            <Stack.Screen name="Detail" component={DetailMovement} options={{
                headerTitle: "Detail",
                headerBackButtonDisplayMode: "minimal"
            }} />
        </Stack.Navigator>
    )
}

export default StockNavigator;