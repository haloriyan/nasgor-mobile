import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Absensi from "../Absensi";
import Detail from "../Absensi/Detail";

const Stack = createNativeStackNavigator();

const AbsensiNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Absensi" component={Absensi} options={{headerShown: false}} />
            <Stack.Screen name="Detail" component={Detail} options={{
                headerTitle: "Detail Cek-in",
                headerBackButtonDisplayMode: "minimal"
            }} />
        </Stack.Navigator>
    )
}

export default AbsensiNavigator;