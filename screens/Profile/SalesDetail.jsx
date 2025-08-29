import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl } from "react-native";
import { Button, Inline, Input, Text, BottomSheet, Switch } from "ripal-ui";
import Currency from "../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";
import { buildWALink } from "../../lib/WaLink";
import Print from "./Print";

const SalesDetail = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const { salesParam } = route.params;
    const [sales, setSales] = useState(salesParam);
    const [isPrinting, setPrinting] = useState(false);
    const [isVoid, setVoid] = useState(sales.status === "VOID");
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);

    const [isVoiding, setVoiding] = useState(false);
    const [restock, setRestock] = useState(false);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
        
    }, [token]);

    useEffect(() => {
        if (isLoading && triggerLoading) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/sales/${sales.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                setSales(res.sales);
                setLoading(false);
                setVoid(res.sales.status === "VOID");
            })
        }
    }, [isLoading, triggerLoading]);

    const refresh = () => {
        setLoading(true);
        setTriggerLoading(true);
    }

    const voidOrder = () => {
        setVoid(true);
        
        axios.post(`${config.baseUrl}/api/sales/${sales.id}/void`, {
            restock,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            refresh();
            setVoiding(false);
            setRestock(false);
        });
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
                <RefreshControl refreshing={isLoading} onRefresh={() => refresh()} />
            }>
                <Inline>
                    <Button circle accent="secondary" style={{paddingHorizontal: 0}} color="#ddd" onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={20} />
                    </Button>
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={16} weight="500Medium" color="#444">{sales.invoice_number}</Text>
                    </View>
                </Inline>

                <Inline>
                    <View style={{flexGrow: 1, gap: 8}}>
                        <Inline gap={5}>
                            <Ionicons name="person-outline" size={13} color={config.colors.slate[400]} />
                            <Text size={11}>Pelanggan</Text>
                        </Inline>
                        <Text weight="600SemiBold" size={14} color={config.colors.slate[700]}>{sales.customer?.name ?? "-"}</Text>
                    </View>
                    {
                        sales.review !== null &&
                        <Inline gap={5}>
                            {[1,1,1,1,1].map((star, s) => (
                                <Ionicons name="star" key={s} color={sales.review.rating <= s ? config.colors.slate[300] : config.colors.yellow[500]} />
                            ))}
                        </Inline>
                    }
                    {
                        (sales.review === null && sales.customer_id !== null) &&
                        <Inline style={styles.sendInvBtn} gap={10} onPress={() => {
                            buildWALink(sales)
                        }}>
                            <Ionicons name="logo-whatsapp" color={'#fff'} size={18} />
                            <Text size={11} color="#fff" weight="600SemiBold">Kirim Invoice</Text>
                        </Inline>
                    }
                </Inline>

                {
                    sales.review !== null &&
                    <View style={styles.card}>
                        <Text size={13}>{sales.review.body}</Text>
                    </View>
                }

                <Inline>
                    <Text size={11} style={{flexGrow: 1}}>Item(s) :</Text>
                    <Text size={11}>{sales.total_quantity}</Text>
                </Inline>

                { sales.items.map((item, i) => (
                    <Inline key={i} style={styles.item}>
                        <Image style={styles.item_image} source={{uri: `${config.baseUrl}/storage/product_images/${item.product?.images[0]?.filename}`}} />
                        <View style={{gap: 4,flexGrow: 1, flexBasis: 64}}>
                            <Inline gap={10} style={{flexWrap: 'wrap'}}>
                                <Text size={14} weight="600SemiBold" color={config.colors.slate[700]}>{item.product?.name}</Text>
                                <Text size={10}>x {item.quantity}</Text>
                            </Inline>

                            <View />
                            { item.addons.map((addon, a) => (
                                <Inline key={a} gap={4}>
                                    <Text size={11}>+ {addon.addon.name}</Text>
                                    <Text size={11}>x {addon.quantity}</Text>
                                </Inline>
                            ))}
                        </View>
                        <View style={{gap: 4}}>
                            <Text weight="600SemiBold" color={config.colors.slate[700]}>{Currency(item.total_price).encode()}</Text>
                            <Text size={11}>{item.price_data.label}</Text>
                            <View />
                            { item.addons.map((addon, a) => (
                                <Text size={11} key={a}>+ {Currency(addon.total_price).encode()}</Text>
                            ))}
                        </View>
                    </Inline>
                ))}

                <View />
                <Inline>
                    <Text size={11} style={{flexGrow: 1}}>Total</Text>
                    <Text size={16} weight="600SemiBold" color={config.colors.primary}>
                        {Currency(sales.total_price).encode()}
                    </Text>
                </Inline>

                <View />

                {
                    sales.order_type &&
                    <View style={{gap: 10}}>
                        <Inline>
                            <Text size={12} style={{flexGrow: 1}}>Tipe Pesanan :</Text>
                            <View style={styles.chip}>
                                <Text size={11} weight="500Medium">{sales.order_type}</Text>
                            </View>
                        </Inline>
                        {
                            sales.order_type?.toLowerCase() === "offline" &&
                            <Inline>
                                <Text size={12} style={{flexGrow: 1}}>Metode Pembayaran :</Text>
                                <View style={styles.chip}>
                                    <Text size={11} weight="500Medium">{sales.payment_method}</Text>
                                </View>
                            </Inline>
                        }
                    </View>
                }

                <View style={{flexGrow: 1}} />

                <View style={{gap: 5}}>
                    <Button onPress={() => {
                        setPrinting(true);
                    }}>Print</Button>
                    { !isVoid &&
                        <Button accent="tertiary" onPress={() => setVoiding(true)}>
                            <Text weight="600SemiBold" color={config.colors.red[500]}>Batalkan Pesanan</Text>
                        </Button>
                    }
                </View>
                
            </KeyboardAwareScrollView>
            
            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Detail Penjualan</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>

            {
                isPrinting &&
                <Print sales={sales} isPrinting={isPrinting} setPrinting={setPrinting} />
            }

            <BottomSheet isVisible={isVoiding} onClose={() => setVoiding(false)}>
                <View style={{gap: 10}}>
                    <Text size={20} weight="600SemiBold" color={config.colors.slate[700]}>Batalkan Pesanan</Text>
                    <Text>Yakin ingin membatalkan pesanan ini?</Text>

                    <View style={{height: 20}} />
                    <Inline>
                        <Text size={12} color={config.colors.slate[500]} style={{flexGrow: 1}}>Kembalikan stok semula</Text>
                        <Switch active={restock} onChange={() => setRestock(!restock)} />
                    </Inline>

                    <View />
                    <Button color="red" onPress={voidOrder}>Batalkan</Button>
                </View>
            </BottomSheet>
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
    card: {
        padding: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
    },
    item: {
        alignItems: 'flex-start'
    },
    item_image: {
        width: 64,
        height: 64,
        borderRadius: 8,
    },
    chip: {
        padding: 5,
        paddingHorizontal: 15,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    sendInvBtn: {
        backgroundColor: config.colors.whatsapp,
        padding: 10,
        paddingHorizontal: 14,
        borderRadius: 999,
    }
})

export default SalesDetail;