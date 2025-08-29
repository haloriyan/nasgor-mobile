import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeNavigator from "./navigator/HomeNavigator";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import ProfileNavigator from "./navigator/ProfileNavigator";
import AbsensiNavigator from "./navigator/AbsensiNavigator";
import PosNavigator from "./navigator/PosNavigator";
import StockNavigator from "./navigator/StockNavigator";

const Tab = createBottomTabNavigator();

const AppNavigator = () => {
    return (
        <Tab.Navigator screenOptions={({route}) => ({
            tabBarStyle: {
                height: 80,
                paddingTop: 8,paddingBottom: 20,
                backgroundColor: "#fff"
            },
        })} initialRouteName="HomeNavigator">
            <Tab.Screen name="HomeNavigator" component={HomeNavigator} options={{
                headerShown: false,
                tabBarLabel: "Home",
                tabBarIcon: ({color, size}) => (
                    <Ionicons name='home-outline' color={color} size={size - 4} />
                )
            }} />
            <Tab.Screen name="AbsensiNavigator" component={AbsensiNavigator} options={{
                headerShown: false,
                tabBarLabel: "Absensi",
                tabBarIcon: ({color, size}) => (
                    <Ionicons name="time-outline" color={color} size={size - 4} />
                )
            }} />
            <Tab.Screen name="PosNavigator" component={PosNavigator} options={{
                headerShown: false,
                tabBarLabel: "Buat",
                tabBarIcon: ({color, size}) => (
                    <Ionicons name="add-outline" color={color} size={size - 4} />
                )
            }} />
            <Tab.Screen name="StockNavigator" component={StockNavigator} options={{
                headerShown: false,
                tabBarLabel: "Transaksi",
                tabBarIcon: ({color, size}) => (
                    <Ionicons name="bag-outline" color={color} size={size - 4} />
                )
            }} />
            <Tab.Screen name="ProfileNavigator" component={ProfileNavigator} options={{
                headerShown: false,
                tabBarLabel: "Lainnya",
                tabBarIcon: ({color, size}) => (
                    <MaterialIcons name='more-horiz' color={color} size={size - 4} />
                )
            }} />
        </Tab.Navigator>
    )
}

export default AppNavigator