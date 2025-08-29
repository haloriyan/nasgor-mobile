import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Profile from "../Profile";
import Sales from "../Profile/Sales";
import SalesDetail from "../Profile/SalesDetail";
import Purchasing from "../Profile/Purchasing";
import PurchasingDetail from "../Profile/Purchasing/Detail";
import Opname from "../Profile/Opname";
import OpnameDetail from "../Profile/Opname/Detail";
import Stock from "../Stock";
import DetailMovement from "../Stock/Detail";
import RequestProduct from "../Profile/Request";
import CreateRequest from "../Profile/Request/CreateRequest";
import StockOrder from "../Profile/StockOrder";
import config from "../../ripal-ui.config";
import CreateStockOrder from "../Profile/StockOrder/Create";

const Stack = createNativeStackNavigator();

const ProfileNavigator = () => {
    return (
        <Stack.Navigator initialRouteName="Profile">
            <Stack.Screen name="Profile" component={Profile} options={{headerShown: false}} />
            <Stack.Screen name="Sales" component={Sales} options={{headerShown: false}} />
            <Stack.Screen name="SalesDetail" component={SalesDetail} options={{headerShown: false}} />
            <Stack.Screen name="Purchasing" component={Purchasing} options={{headerShown: false}} />
            <Stack.Screen name="PurchasingDetail" component={PurchasingDetail} options={{headerShown: false}} />
            <Stack.Screen name="Opname" component={Opname} options={{headerShown: false}} />
            <Stack.Screen name="OpnameDetail" component={OpnameDetail} options={{
                headerTitle: "Stok Opname",
                headerBackButtonDisplayMode: "minimal"
            }} />
            <Stack.Screen name="Stock" component={Stock} options={{headerShown: false}} />
            <Stack.Screen name="Detail" component={DetailMovement} options={{
                headerTitle: "Detail",
                headerBackButtonDisplayMode: "minimal"
            }} />

            <Stack.Screen name="RequestProduct" component={RequestProduct} options={{
                headerShown: false,
                contentStyle: {
                    backgroundColor: config.colors.primary
                }
            }} />
            <Stack.Screen name="CreateRequest" component={CreateRequest} options={{
                headerTitle: "Minta Produk",
                headerBackButtonDisplayMode: "minimal"
            }} />

            <Stack.Screen name="StockOrder" component={StockOrder} options={{headerShown: false}} />
            <Stack.Screen name="CreateStockOrder" component={CreateStockOrder} options={{
                headerTitle: "Request Pembelian",
                headerBackButtonDisplayMode: "minimal"
            }} />
            {/* <Stack.Screen name="EscPos" component={EscPos} options={{headerShown: false}} /> */}
        </Stack.Navigator>
    )
}

export default ProfileNavigator;