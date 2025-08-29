import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl } from "react-native";
import { Button, Circle, Dialog, Inline, Input, Text, Toggle } from "ripal-ui";
import Currency from "../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";
import dayjs from "dayjs";

const Sales = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);

    const [page, setPage] = useState(1);
    const [raw, setRaw] = useState(null);
    const [sales, setSales] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('SEMUA');
    const [orderType, setOrderType] = useState('SEMUA');
    const [showFilter, setShowFilter] = useState(false);

    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);

    useEffect(() => {
        AsyncStorage.getItem('user_data').then(u => setUser(JSON.parse(u)));
    }, []);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/sales?order_type=${orderType}&payment_method=${paymentMethod}&page=${page}`, axiosConfig)
            .then(response => {
                let res = response.data;
                let theSales = [...sales];
                res.sales.data.map(item => theSales.push(item));

                setLoading(false);
                setRaw(res.sales);
                setSales(theSales);
            })
            .catch(e => console.error(e))
        }
    }, [token, isLoading, triggerLoading, page]);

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
                    setPage(1);
                    setSales([]);
                    setLoading(true);
                    setTriggerLoading(true);
                }} />
            }>
                <Inline>
                    {/* <Button circle accent="secondary" style={{paddingHorizontal: 0}} color="#ddd" onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={20} />
                    </Button> */}
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={16} weight="500Medium" color="#444">Transaksi Penjualan</Text>
                    </View>
                </Inline>

                {
                    sales.length === 0 &&
                    <Text>Tidak ada data</Text>
                }

                { sales.map((sale, s) => (
                    <Pressable key={s} style={styles.item} onPress={() => navigation.navigate('SalesDetail', {
                        salesParam: sale,
                    })}>
                        <Inline gap={10}>
                            <Ionicons name="person-outline" color={config.colors.slate[500]} />
                            <Text size={12} style={{flexGrow: 1}}>{sale.customer?.name ?? "-"}</Text>
                            <Text size={10} color={config.colors.slate[400]}>{dayjs(sale.created_at).format('DD MMM, HH:mm')}</Text>
                        </Inline>
                        <Text size={16} weight="600SemiBold" color={config.colors.slate[700]}>{sale.invoice_number}</Text>
                        <View />
                        <Inline gap={10}>
                            <Ionicons name="cube-outline" color={config.colors.slate[500]} />
                            <Text size={11} style={{flexGrow: 1}}>{sale.total_quantity} item(s)</Text>
                        </Inline>
                        <Inline gap={6}>
                            <Ionicons name="cash-outline" color={config.colors.slate[500]} />
                            <Text size={11} style={{flexGrow: 1}}>{Currency(sale.total_price).encode()}</Text>
                            {
                                sale.order_type &&
                                <View style={styles.chip}>
                                    <Text size={11}>{sale.order_type}</Text>
                                </View>
                            }
                            {
                                sale.payment_method &&
                                <View style={styles.chip}>
                                    <Text size={11}>{sale.payment_method}</Text>
                                </View>
                            }
                            {
                                sale.status === "PUBLISHED" &&
                                <View style={{
                                    ...styles.payment_status,
                                    backgroundColor: config.colors[sale.payment_status === "PAID" ? 'green' : 'red'][500],
                                }}>
                                    <Text size={10} color="#fff">{sale.payment_status === "PAID" ? "Lunas" : "Belum Bayar"}</Text>
                                </View>
                            }
                            { sale.status === "VOID" &&
                                <View style={{
                                    ...styles.payment_status,
                                    backgroundColor: config.colors.red[500],
                                }}>
                                    <Text size={10} color="#fff">Dibatalkan</Text>
                                </View>
                            }
                        </Inline>
                    </Pressable>
                ))}

                { raw?.next_page_url !== null &&
                    <Button accent="tertiary" onPress={() => {
                        setPage(page + 1);
                        setLoading(true);
                        setTriggerLoading(true);
                    }}>Lainnya</Button>
                }
                {/* <Text>{raw?.next_page_url}</Text> */}

                <View style={{height: 60}} />
                
            </KeyboardAwareScrollView>

            <View style={styles.fab}>
                <Circle size={48} onPress={() => setShowFilter(true)}>
                    <Ionicons name="filter-outline" size={24} color={'#fff'} />
                </Circle>
            </View>

            <Dialog visible={showFilter} onDismiss={() => setShowFilter(false)}>
                <Inline>
                    <Text size={16} weight="600SemiBold" color={config.colors.slate[700]} style={{flexGrow: 1}}>Filter</Text>
                    <Pressable onPress={() => setShowFilter(false)}>
                        <Ionicons name="close-outline" size={20} />
                    </Pressable>
                </Inline>
                <View />

                <View style={{gap: 10}}>
                    <Text size={12}>Tipe Pesanan :</Text>
                    <View style={{flexGrow: 1}}>
                        <Toggle
                            options={['SEMUA', 'OFFLINE', 'ONLINE']}
                            value={orderType} setValue={setOrderType}
                        />
                    </View>
                </View>
                <View style={{gap: 10}}>
                    <Text size={12}>Metode Pembayaran :</Text>
                    <View style={{flexGrow: 1}}>
                        <Toggle
                            options={['SEMUA', 'CASH', 'QRIS']}
                            value={paymentMethod} setValue={setPaymentMethod}
                        />
                    </View>
                </View>

                <View />

                <Button onPress={() => {
                    setSales([]);
                    setLoading(true);
                    setTriggerLoading(true);
                    setShowFilter(false);
                }}>Terapkan</Button>
            </Dialog>

            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                {/* <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable> */}
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Penjualan</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingTop: 25,
        flexGrow: 1,
        backgroundColor: '#fff',
        gap: 20,
    },
    header:{ 
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 25,
        position: 'absolute',
        left: 0,right: 0,
        shadowColor: '#ddd',
        shadowOpacity: 0.7,
        shadowRadius: 10,
    },
    item: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
        padding: 20,
        gap: 10,
    },
    payment_status: {
        padding: 5,
        paddingHorizontal: 8,
        borderRadius: 8,
    },
    chip: {
        padding: 5,
        paddingHorizontal: 12,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    fab: {
        position: 'absolute',
        bottom: 20,right: 20,
    }
})

export default Sales;