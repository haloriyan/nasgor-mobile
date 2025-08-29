import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl } from "react-native";
import { Button, Inline, Input, Switch, Text } from "ripal-ui";
import Currency from "../../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../../lib/AsyncStorage";
import axios from "axios";
import config from "../../../ripal-ui.config";
import BottomSheet from "../../../components/BottomSheet";
import { useIsFocused } from "@react-navigation/native";
import InArray from "../../../lib/InArray";

const StockOrder = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [isLoading, setLoading] = useState(false);
    const [triggerLoading, setTriggerLoading] = useState(false);
    const [orders, setOrders] = useState([]);
    const [showDetail, setShowDetail] = useState(false);
    const [storeData, setStoreData] = useState(true);
    const [user, setUser] = useState(null);
    const isFocused = useIsFocused();

    const [products, setProducts] = useState([]);
    
    const chooseItem = (item) => {
        let theProducts = [...products];
        let itemIndex = theProducts.findIndex(data => data.identifier == item.identifier);
        if (itemIndex < 0) {
            theProducts.push(item);
        } else {
            theProducts.splice(itemIndex, 1);
        }
        setProducts(theProducts);
    }

    useEffect(() => {
        if (isFocused) {
            setLoading(true);
            setTriggerLoading(true);
        }
    }, [isFocused]);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
        
    }, [token]);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/stock_order`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                setLoading(false);
                setOrders(res.orders);
                setUser(res.user);
            })
        } 
    }, [isLoading, triggerLoading, token]);

    const proceed = () => {
        let productIDs = [];
        products.map(prod => productIDs.push(prod.product_id));
        axios.post(`${config.baseUrl}/api/stock_order/accept`, {
            product_ids: productIDs,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setLoading(true);
            setTriggerLoading(true);
            setProducts([]);
            setShowDetail(false);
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
                        <Text size={16} weight="500Medium" color="#444">Request Pembelian</Text>
                    </View>
                </Inline>

                <View style={{gap: 15}}>
                    { orders.map((ord, o) => {
                        let inCart = products.findIndex(prod => prod.identifier === ord.identifier) >= 0;
                        if (!inCart) {
                            return (
                                <Inline key={o}>
                                    {
                                        ord.product.images.length === 0 ?
                                        <View style={styles.product_image}>
                                            <Ionicons name="image-outline" size={20} color={config.colors.slate[600]} />
                                        </View>
                                        :
                                        <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${ord.product.images[0].filename}`}} />
                                    }
                                    <View style={{flexGrow: 1,gap: 5}}>
                                        <Text size={13}>{ord.product.name}</Text>
                                        <Inline gap={6}>
                                            <Text size={11}>Jumlah :</Text>
                                            <Text size={12} weight="600SemiBold" color={config.colors.slate[700]}>{ord.total_quantity}</Text>
                                        </Inline>
                                    </View>
                                    {
                                        InArray('stock_order_taker', user?.permissions ?? []) &&
                                        <Button height={36} color="green" style={{borderRadius: 8,paddingHorizontal: 12}} onPress={() => chooseItem(ord)}>
                                            <Ionicons name="checkmark-outline" color={'#fff'} size={20} />
                                        </Button>
                                    }
                                </Inline>
                            )
                        }
                    })}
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
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Request Pembelian</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>

            {
                InArray('stock_order', user?.permissions ?? []) &&
                <Button circle style={styles.fab} onPress={() => {
                    navigation.navigate('CreateStockOrder', {
                        branchParam: user.access.branch
                    })
                }}>
                    <Ionicons name="add-outline" color={'#fff'} size={20} />
                </Button>
            }

            {
                products.length > 0 &&
                <Inline style={styles.summary}>
                    <View style={{flexGrow: 1,gap: 5}}>
                        <Text size={11}>Produk yang Dibelikan</Text>
                        <Inline gap={0}>
                            <Text size={13}>{products.length} produk.</Text>
                            <TouchableOpacity style={{paddingHorizontal: 12}} onPress={() => setShowDetail(true)}>
                                <Text size={12} color={config.colors.primary} weight="600SemiBold">Detail</Text>
                            </TouchableOpacity>
                        </Inline>
                    </View>
                    <Button color="green" height={38} style={{paddingHorizontal: 16,borderRadius: 99}} onPress={proceed}>
                        <Text size={12} weight="600SemiBold" color="#fff">Proses</Text>
                        {/* <Ionicons name="arrow-forward-outline" color={'#fff'} size={18} /> */}
                    </Button>
                </Inline>
            }

            {
                showDetail &&
                <BottomSheet onClose={() => setShowDetail(false)}>
                    <Inline>
                        <View style={{flexGrow: 1, gap: 5}}>
                            <Text size={20} weight="600SemiBold" color={config.colors.slate[700]}>Detail</Text>
                            <Text size={11}>Daftar Produk yang Dibelikan</Text>
                        </View>
                    </Inline>

                    <View style={{marginTop: 20,gap: 15}}>
                        { products.map((item, i) => (
                            <Inline gap={15} key={i}>
                                {
                                    item.product.images?.length === 0 ?
                                    <View style={styles.product_image}>
                                        <Ionicons name="image-outline" size={20} color={config.colors.slate[600]} />
                                    </View>
                                    :
                                    <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${item.product.images[0].filename}`}} />
                                }
                                <View style={{flexGrow: 1,gap: 5}}>
                                    <Text size={13}>{item.product.name}</Text>
                                    <Inline gap={6}>
                                        <Text size={11}>Jumlah :</Text>
                                        <Text size={12} weight="600SemiBold" color={config.colors.slate[700]}>{item.total_quantity}</Text>
                                    </Inline>
                                </View>
                                <TouchableOpacity onPress={() => chooseItem(item)}>
                                    <Text weight="600SemiBold" color={config.colors.red[500]}>Batal</Text>
                                </TouchableOpacity>
                            </Inline>
                        )) }
                    </View>

                    {/* <Inline style={{marginTop: 20}}>
                        <Text size={12} style={{flexGrow: 1}}>Catat di Data Pembelian?</Text>
                        <Switch active={storeData} onChange={() => setStoreData(!storeData)} />
                    </Inline> */}

                    <Button color="green" style={{marginTop: 20}} onPress={proceed}>Proses</Button>
                </BottomSheet>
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
    product_image: {
        width: 46,
        height: 46,
        borderRadius: 8,
        backgroundColor: config.colors.slate[200],
        alignItems: 'center',
        justifyContent: 'center',
    },
    summary: {
        position: 'absolute',
        bottom: 10,left: 20,right: 20,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        borderRadius: 12,
        gap: 5
    },
    fab: {
        position: 'absolute',
        bottom: 20,right: 20,
        paddingHorizontal: 0
    }
})

export default StockOrder;