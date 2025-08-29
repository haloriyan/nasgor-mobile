import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl } from "react-native";
import { Button, Dialog, Inline, Input, Text } from "ripal-ui";
import Currency from "../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";
import DateTimePicker, { useDefaultStyles } from "react-native-ui-datepicker";
import dayjs from "dayjs";
import { useDebouncedCallback } from "use-debounce";

const Stock = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [products, setProducts] = useState([]);
    const [user, setUser] = useState(null);
    const [branchID, setBranchID] = useState(null);
    const [q, setQ] = useState('');

    // datepicker
    const pickerDefaultStyles = useDefaultStyles();
    const [startDate, setStartDate] = useState(dayjs());
    const [endDate, setEndDate] = useState(dayjs());
    const [isSelectingDate, setSelectingDate] = useState(false);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);

    useEffect(() => {
        AsyncStorage.getItem('user_data').then(u => setUser(JSON.parse(u)));
    }, []);

    useEffect(() => {
        setLoading(true);
        setTriggerLoading(true);
    }, [branchID]);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            
            axios.get(`${config.baseUrl}/api/movement?branch_id=${branchID}&start_date=${startDate.format('YYYY-MM-DD')}&end_date=${endDate.format('YYYY-MM-DD')}&q=${q}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                
                setLoading(false);
                setProducts(res.products);
                
            })
        }
    }, [isLoading, triggerLoading, token]);

    const debounceSearch = useDebouncedCallback(() => {
        setLoading(true);
        setTriggerLoading(true);
    }, 400);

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
                    <View style={{gap: 10, flexGrow: 1}}>
                        <Text size={20} weight="500Medium" color="#444" style={{padding: 20,paddingVertical: 0}}>Pergerakan Stok</Text>
                        {
                            user !== null &&
                            <ScrollView horizontal gap={10} contentContainerStyle={{gap: 10}} showsHorizontalScrollIndicator={false}>
                                <View /><View />
                                <Pressable style={[styles.branch_item, branchID === null ? styles.branch_item_active : null]} onPress={() => setBranchID(null)}>
                                    <Text size={11} color={branchID === null ? "#fff" : config.colors.primary}>Semua</Text>
                                </Pressable>
                                { user.accesses.map((acc, a) => (
                                    <Pressable key={a} style={[styles.branch_item, branchID === acc.branch_id ? styles.branch_item_active : null]} onPress={() => setBranchID(acc.branch_id)}>
                                        <Text size={11} color={branchID === acc.branch_id ? "#fff" : config.colors.primary}>{acc.branch.name}</Text>
                                    </Pressable>
                                ))}
                                <View /><View />
                            </ScrollView>
                        }
                    </View>
                </Inline>

                <View style={{gap: 20,padding: 20,paddingTop: 10}}>
                    <Inline alignItems="flex-end">
                        <View style={{flexGrow: 1}}>
                            <Input label="Cari produk" value={q} onChangeText={e => {
                                setQ(e);
                                debounceSearch();
                            }} />
                        </View>
                        <Inline onPress={() => setSelectingDate(true)} style={{height: 50}}>
                            <Inline gap={10} style={{flexGrow: 1}}>
                                <Ionicons name="calendar-outline" size={12} color={config.colors.primary} />
                                <Text size={11}>{startDate?.format('DD MMM')} - {endDate?.format('DD MMM')}</Text>
                            </Inline>
                            <Ionicons name="chevron-down-outline" size={20} color={config.colors.slate[700]} />
                        </Inline>
                    </Inline>

                    { products.map((product, p) => (
                        <Pressable key={p} style={styles.item} onPress={() => navigation.navigate('Detail', {
                            product,
                            startDateParam: startDate,
                            endDateParam: endDate,
                        })}>
                            <Inline>
                                {
                                    product.images.length > 0 ?
                                        <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${product.images[0]?.filename}`}} />
                                    :
                                    <View style={styles.product_image}>
                                        <Ionicons name="image-outline" size={20} color={config.colors.slate[700]} />
                                    </View>
                                }
                                
                                <View style={{flexGrow: 1, gap: 5, flexBasis: 1000, flexShrink: 1}}>
                                    <Text>{product.name}</Text>
                                    <Inline gap={5}>
                                        <Ionicons name="storefront-outline" size={13} color={config.colors.slate[400]} />
                                        <Text color={config.colors.slate[400]} size={11}>{product.branch.name}</Text>
                                    </Inline>
                                </View>
                                <View style={{gap: 5}}>
                                    <Text size={11}>Stok :</Text>
                                    <Text weight="600SemiBold" color={config.colors.slate[700]}>{product.quantity}</Text>
                                </View>
                            </Inline>
                            {/* <Inline style={styles.card}>
                                <View style={styles.card_section}>
                                    <Inline gap={4}>
                                        <Ionicons name="arrow-down-outline" size={13} />
                                        <Text size={10}>Masuk</Text>
                                    </Inline>
                                    <Text size={15} weight="600SemiBold" color={config.colors.green[500]}>{product.movements.inbound}</Text>
                                </View>
                                <View style={styles.card_section}>
                                    <Inline gap={4}>
                                        <Ionicons name="arrow-up-outline" size={13} />
                                        <Text size={10}>Keluar</Text>
                                    </Inline>
                                    <Text size={15} weight="600SemiBold" color={config.colors.red[500]}>{product.movements.outbound}</Text>
                                </View>
                                <View style={styles.card_section}>
                                    <Inline gap={4}>
                                        <Ionicons name="sync-outline" size={13} />
                                        <Text size={10}>Opname</Text>
                                    </Inline>
                                    <Text size={15} weight="600SemiBold">{product.movements.opname}</Text>
                                </View>
                            </Inline> */}
                        </Pressable>
                    ))}
                </View>
                
            </KeyboardAwareScrollView>
            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Pergerakan Stok</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>

            <Dialog visible={isSelectingDate} onDismiss={() => setSelectingDate(false)}>
                <Text size={18} weight="600SemiBold">Atur Rentang Tanggal Laporan</Text>
                <View style={{height: 5}} />
                <DateTimePicker
                    mode="range"
                    styles={{
                        ...pickerDefaultStyles,
                        selected: {
                            backgroundColor: config.colors.primary
                        }
                    }}
                    startDate={startDate}
                    endDate={endDate}
                    onChange={({startDate, endDate}) => {
                        setStartDate(dayjs(startDate));
                        setEndDate(dayjs(endDate));
                    }}
                    min={1} max={999999999999}
                />

                <Button onPress={() => {
                    setLoading(true);
                    setTriggerLoading(true);
                    setSelectingDate(false);
                }}>Tampilkan Data</Button>
            </Dialog>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        // padding: 20,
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
    item: {
        gap: 14,
    },
    product_image: {
        width: 56,
        height: 56,
        backgroundColor: '#eee',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },
    card: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
    },
    card_section: {
        flexGrow: 1,
        gap: 5,
        padding: 10,
    },
    branch_item: {
        borderRadius: 999,
        backgroundColor: `${config.colors.primary}25`,
        padding: 8,
        paddingHorizontal: 15,
    },
    branch_item_active: {
        backgroundColor: config.colors.primary
    }
})

export default Stock;