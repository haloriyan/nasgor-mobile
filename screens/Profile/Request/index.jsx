import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl, Dimensions } from "react-native";
import { Button, Inline, Input, Text, Toggle } from "ripal-ui";
import Currency from "../../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../../lib/AsyncStorage";
import axios from "axios";
import config from "../../../ripal-ui.config";
import CreateRequest from "./CreateRequest";
import BottomSheet from "../../../components/BottomSheet";
import In from "./In";
import Out from "./Out";
import DetailToAccept from "./DetailToAccept";
import { useIsFocused } from "@react-navigation/native";

const RequestProduct = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [branches, setBranches] = useState([]);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [showDetail, setShowDetail] = useState(false);
    const isFocused = useIsFocused();

    const [viewing, setViewing] = useState('in');
    const [myRequests, setMyRequests] = useState([]);
    const [incomingRequests, setIncomingRequests] = useState([]);

    const [carts, setCarts] = useState([]);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);

    useEffect(() => {
        if (isFocused) {
            setLoading(true);
            setTriggerLoading(true);
        }
    }, [isFocused])

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);

            axios.get(`${config.baseUrl}/api/minta`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                setBranches(res.branches);
                setIncomingRequests(res.incoming_requests);
                setMyRequests(res.my_requests);
            })
            .finally(() => setLoading(false));
        }
    }, [isLoading, triggerLoading, token]);
    
    const chooseItem = (item) => {
        let theCarts = [...carts];
        let itemIndex = theCarts.findIndex(data => data.id == item.id);
        if (itemIndex < 0) {
            theCarts.push(item);
        } else {
            theCarts.splice(itemIndex, 1);
        }
        setCarts(theCarts);
    }

    const proceed = () => {
        let ids = [];
        carts.map((cart, c) => {
            ids.push(cart.id);
        })
        axios.post(`${config.baseUrl}/api/minta/accept`, {
            ids,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setShowDetail(false);
            setLoading(true);
            setTriggerLoading(true);
            setCarts([]);
        })
    }

    return (
        <React.Fragment>
            <KeyboardAwareScrollView contentContainerStyle={styles.container} scrollEventThrottle={16} showsVerticalScrollIndicator={false} onScroll={e => {
                let pos = e.nativeEvent.contentOffset.y;
                if (pos < 100) {
                    setHeaderTop(-100 + pos);
                }

                setScroll(pos);
            }} refreshControl={
                <RefreshControl refreshing={isLoading} onRefresh={() => {
                    setLoading(true);
                    setTriggerLoading(true);
                }} />
            }>
                <Inline>
                    <Button circle accent="secondary" style={{paddingHorizontal: 0}} color="#ddd" onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={20} />
                    </Button>
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={16} weight="500Medium" color="#444">Request Produk</Text>
                    </View>
                </Inline>

                <Inline gap={0} style={styles.option_area}>
                    <Pressable style={[styles.option_item, viewing === 'in' ? styles.option_active : null]} onPress={() => setViewing('in')}>
                        <Text size={12} weight={viewing === 'in' ? "600SemiBold" : "400Regular"} color={viewing === 'in' ? config.colors.primary : config.colors.slate[700]}>Keluar</Text>
                    </Pressable>
                    <Pressable style={[styles.option_item, viewing === 'out' ? styles.option_active : null]} onPress={() => setViewing('out')}>
                        <Text size={12} weight={viewing === 'out' ? "600SemiBold" : "400Regular"} color={viewing === 'out' ? config.colors.primary : config.colors.slate[700]}>Masuk</Text>
                    </Pressable>
                </Inline>

                {
                    viewing === "in" &&
                    <In requests={incomingRequests} token={token} acc={chooseItem} carts={carts} refresh={() => {
                        setLoading(true);
                        setTriggerLoading(true);
                    }} />
                }
                {
                    viewing === "out" &&
                    <Out requests={myRequests} />
                }
                
            </KeyboardAwareScrollView>

            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateRequest', {
                branches,
            })}>
                <Ionicons name="add-outline" color={'#fff'} size={20} />
            </TouchableOpacity>

            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Request Produk</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>

            {
                carts.length > 0 &&
                <Inline style={styles.summary}>
                    <View style={{flexGrow: 1,gap: 5}}>
                        <Text size={11}>Produk yang Disetujui</Text>
                        <Inline gap={0}>
                            <Text size={13}>{carts.length} item(s).</Text>
                            <TouchableOpacity style={{paddingHorizontal: 12}} onPress={() => setShowDetail(true)}>
                                <Text size={12} color={config.colors.primary} weight="600SemiBold">Detail</Text>
                            </TouchableOpacity>
                        </Inline>
                    </View>
                    <Button color="green" height={38} style={{paddingHorizontal: 20,borderRadius: 99}} onPress={proceed}>
                        <Text size={12} weight="600SemiBold" color="#fff">Proses</Text>
                    </Button>
                </Inline>
            }

            {
                showDetail &&
                <DetailToAccept setShowDetail={setShowDetail} carts={carts} chooseItem={chooseItem} proceed={proceed} />
            }
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingTop: 65,
        flexGrow: 1,
        backgroundColor: '#fff',
        gap: 20,
    },
    header:{ 
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 65,
        position: 'absolute',
        left: 0,right: 0,
        shadowColor: '#ddd',
        shadowOpacity: 0.7,
        shadowRadius: 10,
    },
    fab: {
        position: 'absolute',
        bottom: 20,right: 20,
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: config.colors.primary,
        borderRadius: 99
    },
    option_area: {
        padding: 6,
        borderRadius: 8,
        backgroundColor: config.colors.slate[100],
    },
    option_item: {
        flexGrow: 1,
        alignItems: 'center',
        borderRadius: 8,
        paddingVertical: 10,
    },
    option_active: {
        backgroundColor: '#fff',
        shadowColor: '#ddd',
        shadowOpacity: 0.6,
        shadowRadius: 10,
        shadowOffset: {width: 1,height: 1}
    },
    summary: {
        position: 'absolute',
        bottom: 10,left: 20,right: 88,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        borderRadius: 12,
        gap: 5
    }
})

export default RequestProduct;