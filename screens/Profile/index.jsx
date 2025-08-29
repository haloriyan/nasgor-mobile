import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Circle, Inline, Skeleton, Text, BottomSheet, Switch } from "ripal-ui";
import AsyncStorage from "../../lib/AsyncStorage";
import Initial from "../../lib/Initial";
import { Ionicons } from "@expo/vector-icons";
import config from "../../ripal-ui.config";
import * as Updates from "expo-updates";
import axios from "axios";
import { useIsFocused } from "@react-navigation/native";
import InArray from "../../lib/InArray";

const Profile = ({navigation, route}) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [autoPrint, setAutoPrint] = useState(false);

    const [showSwitcher, setShowSwitcher] = useState(false);
    const [isSwitching, setSwitching] = useState(false);
    const isFocused = useIsFocused();

    const logout = async () => {
        await AsyncStorage.removeItem('user_data');
        await AsyncStorage.removeItem('user_token');
        
        navigation.replace('AuthNavigator', {
            screen: "Login"
        });
    }
    
    useEffect(() => {
		const getAutoPrint = async () => {
			let def = await AsyncStorage.getItem('auto_print');
            console.log(def);
            
			setAutoPrint(JSON.parse(def));
		}

		getAutoPrint();
	}, []);

    useEffect(() => {
        if (isFocused && route.params?.navigateTo) {
            
            navigation.navigate(route.params?.navigateTo, route.params);
            navigation.setParams({ navigateTo: null });
        }
    }, [isFocused, route])

    useEffect(() => {
        const fetchUser = async () => {
            let u = await AsyncStorage.getItem('user_data');
            setUser(JSON.parse(u));
        }

        fetchUser();
    }, []);
    useEffect(() => {
        const fetchToken = async () => {
            let tok = await AsyncStorage.getItem('user_token');
            setToken(tok);
        }

        fetchToken();
    }, []);

    const reloadApp = async () => {
        
        await Updates.reloadAsync();
        setSwitching(true);
    }

    const switchBranch = (accessID) => {
        setSwitching(true);
        axios.get(`${config.baseUrl}/api/user/switch-branch/${accessID}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            reloadApp();
        })
    }

    if (user === null) return null;

    return (
        <React.Fragment>
            <View style={styles.top_area} />
            <ScrollView contentContainerStyle={styles.container} style={{
                position: 'absolute',
                top: 0,left: 0,right: 0,bottom: 0,
            }}>
                <View style={styles.profile_area}>
                    <Circle size={86} color="#fff">
                        <Text color={config.colors.primary} size={24} weight="700Bold">{Initial(user.name)}</Text>
                    </Circle>
                    <Text size={20} weight="600SemiBold" color="#fff">{user.name}</Text>
                </View>

                <Inline style={{...styles.card, padding: 20,paddingVertical: 20,}}>
                    <View style={{...styles.item_icon, width: 46,height: 46, backgroundColor: config.colors.primary}}>
                        <Ionicons name="storefront-outline" color={'#fff'} size={24} />
                    </View>
                    <View style={{gap: 4,flexGrow: 1}}>
                        <Text size={10}>Cabang</Text>
                        <Text size={16} weight="600SemiBold" color={config.colors.slate[700]}>{user.access.branch.name}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setShowSwitcher(true)}>
                        <Text weight="600SemiBold" color={config.colors.primary}>Ganti</Text>
                    </TouchableOpacity>
                </Inline>

                <View style={styles.card}>
                    <Inline style={styles.item} onPress={() => navigation.navigate('Stock', {
                        user, token,
                    })}>
                        <View style={{...styles.item_icon, backgroundColor: config.colors.blue[500]}}>
                            <Ionicons name="stats-chart-outline" size={18} color={config.colors.white} />
                        </View>
                        <Text size={12} style={{flexGrow: 1}}>Pergerakan Stok</Text>
                        <Ionicons name="arrow-forward-outline" size={18} color={config.colors.slate[400]} />
                    </Inline>

                    { (InArray('stock_order', user.permissions) || InArray('stock_order_taker', user.permissions)) &&
                        <Inline style={styles.item} onPress={() => navigation.navigate('StockOrder', {
                            user, token,
                        })}>
                            <View style={{...styles.item_icon, backgroundColor: config.colors.lime[500]}}>
                                <Ionicons name="document-text-outline" size={18} color={config.colors.white} />
                            </View>
                            <Text size={12} style={{flexGrow: 1}}>Request Pembelian</Text>
                            <Ionicons name="arrow-forward-outline" size={18} color={config.colors.slate[400]} />
                        </Inline>
                    }
                    
                    { InArray('stock_request', user.permissions) &&
                        <Inline style={styles.item} onPress={() => navigation.navigate('RequestProduct', {
                            user, token,
                        })}>
                            <View style={{...styles.item_icon, backgroundColor: config.colors.purple[500]}}>
                                <Ionicons name="cube-outline" size={18} color={config.colors.white} />
                            </View>
                            <Text size={12} style={{flexGrow: 1}}>Request Produk</Text>
                            <Ionicons name="arrow-forward-outline" size={18} color={config.colors.slate[400]} />
                        </Inline>
                    }
                    { InArray('purchasing', user.permissions) &&
                        <Inline style={styles.item} onPress={() => navigation.navigate('Purchasing', {
                            user, token,
                        })}>
                            <View style={{...styles.item_icon, backgroundColor: config.colors.green[500]}}>
                                <Ionicons name="cash-outline" size={18} color={config.colors.white} />
                            </View>
                            <Text size={12} style={{flexGrow: 1}}>Pembelian</Text>
                            <Ionicons name="arrow-forward-outline" size={18} color={config.colors.slate[400]} />
                        </Inline>
                    }
                    { InArray('inventory', user.permissions) &&
                        <Inline style={styles.item} onPress={() => navigation.navigate('Opname', {
                            user, token,
                        })}>
                            <View style={{...styles.item_icon, backgroundColor: config.colors.orange[500]}}>
                                <Ionicons name="cube-outline" size={18} color={config.colors.white} />
                            </View>
                            <Text size={12} style={{flexGrow: 1}}>Stok Opname</Text>
                            <Ionicons name="arrow-forward-outline" size={18} color={config.colors.slate[400]} />
                        </Inline>
                    }
                </View>
                <View style={styles.card}>
                    <Inline style={styles.item}>
                        <Text size={12} style={{flexGrow: 1}}>Auto Print</Text>
                        <Switch active={autoPrint} onChange={() => {
                            let newValue = !autoPrint;
                            console.log(newValue);
                            
                            setAutoPrint(newValue);
                            AsyncStorage.setItem('auto_print', JSON.stringify(newValue));
                        }} />
                    </Inline>
                </View>
                <View style={styles.card}>
                    <Inline style={styles.item} onPress={logout}>
                        <View style={{...styles.item_icon, backgroundColor: config.colors.red[500]}}>
                            <Ionicons name="log-out-outline" size={18} color={config.colors.white} />
                        </View>
                        <Text size={12} style={{flexGrow: 1}}>Logout</Text>
                        <Ionicons name="arrow-forward-outline" size={18} color={config.colors.slate[400]} />
                    </Inline>
                </View>
            </ScrollView>

            <BottomSheet isVisible={showSwitcher} onClose={() => setShowSwitcher(false)}>
                <Text size={20} weight="600SemiBold" color={config.colors.slate[700]}>Ganti Cabang</Text>
                {
                    isSwitching ?
                    <Inline justifyContent="center" style={{marginTop: 40,marginBottom: 20}}>
                        <ActivityIndicator />
                        <Text>Memproses...</Text>
                    </Inline>
                    :
                    <View style={{gap: 10, marginTop: 20}}>
                        { user.accesses.map((acc, a) => (
                            <Inline key={a} style={{
                                ...styles.branch_item,
                                borderColor: acc.branch.id === user.access.branch_id ? config.colors.primary : config.colors.slate[200]
                            }} onPress={() => switchBranch(acc.id)}>
                                {
                                    acc.branch.icon === null ?
                                    <View style={{...styles.branch_icon, backgroundColor: config.colors.slate[300]}}>
                                        <Ionicons name="image-outline" />
                                    </View>
                                    :
                                    <Image style={styles.branch_icon} source={{uri: `${config.baseUrl}/storage/branch_icons/${acc.branch.icon}`}} />
                                }
                                <Text size={12} weight="500Medium">{acc.branch.name}</Text>
                            </Inline>
                        )) }
                    </View>
                }
            </BottomSheet>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingTop: 65,
        flexGrow: 1,
        gap: 20,
    },
    profile_area: {
        alignItems: 'center',
        gap: 15,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        // borderWidth: 1,
        // borderColor: '#ddd',
        paddingVertical: 15,
    },
    item: {
        padding: 10,
        paddingHorizontal: 20,
    },
    item_icon: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
    },
    access_item: {
        backgroundColor: '#fff',
        padding: 8,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: '#dfdfdf',
        borderRadius: 8,
    },
    top_area: {
        backgroundColor: config.colors.primary,
        height: 260,
    },
    branch_item: {
        borderWidth: 1,
        padding: 20,
        borderRadius: 12,
    },
    branch_icon: {
        width: 36,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center'
    }
});

export default Profile;