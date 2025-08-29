import React, { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Inline, Text, Toggle, BottomSheet, Circle, Button } from "ripal-ui";
import config from "../../ripal-ui.config";
import { Ionicons } from "@expo/vector-icons";
import Currency from "../../lib/Currency";
import Customer from "./Customer";
import AsyncStorage from "../../lib/AsyncStorage";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { buildWALink } from "../../lib/WaLink";
import Print from "../Profile/Print";

const Summary = ({items, setItems, setViewing}) => {
    const [customer, setCustomer] = useState(null);
    const [isSelectingCustomer, setSelectingCustomer] = useState(false);
    const [user, setUser] = useState(null);
    const [canSubmit, setCanSubmit] = useState(false);
    const [isSubmitting, setSubmitting] = useState(false);
    const [token, setToken] = useState(null);
    const [orderType, setOrderType] = useState('OFFLINE');
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [isDone, setDone] = useState(false);
    const [sales, setSales] = useState(null);
    const [isPrinting, setPrinting] = useState(false);
    const navigation = useNavigation();

    useEffect(() => {
        const loadUser = async () => {
            const u = await AsyncStorage.getItem('user_data');
            
            setUser(JSON.parse(u));
        }

        loadUser();
    }, []);
    useEffect(() => {
        const loadToken = async () => {
            const tok = await AsyncStorage.getItem('user_token');
            
            setToken(tok);
        }

        loadToken();
    }, []);

    useEffect(() => {
        if (items.length > 0) {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    }, [items])

    const changeQty = (action, index) => {
        let theItems = [...items];
        let theItem = { ...theItems[index] };

        if (action === "increase") {
            theItem.quantity += 1;
        } else {
            if (theItem.quantity === 1) {
                theItems.splice(index, 1);
                setItems(theItems);
                return;
            } else {
                theItem.quantity -= 1;
            }
        }

        theItem.total_price = theItem.price * theItem.quantity;

        let additionalPrice = 0;
        if (theItem.addons && theItem.addons.length > 0) {
            additionalPrice = theItem.addons.reduce((sum, addon) => sum + addon.total_price, 0);
        }
        theItem.grand_total = theItem.total_price + additionalPrice;

        theItems[index] = theItem;
        setItems(theItems);
    };

    const changeAddonQty = (action, itemIndex, addonIndex) => {
        let updatedItems = [...items];
        let item = { ...updatedItems[itemIndex] };
        let addon = { ...item.addons[addonIndex] };

        if (action === "increase") {
            addon.quantity += 1;
        } else {
            if (addon.quantity === 1) {
                item.addons.splice(addonIndex, 1);
            } else {
                addon.quantity -= 1;
            }
        }

        if (item.addons[addonIndex]) {
            addon.total_price = addon.price * addon.quantity;
            item.addons[addonIndex] = addon;
        }

        // Recalculate grand total
        const addonTotal = item.addons.reduce((sum, a) => sum + a.total_price, 0);
        item.total_price = item.price * item.quantity;
        item.grand_total = item.total_price + addonTotal;

        updatedItems[itemIndex] = item;
        setItems(updatedItems);
    };

    const submit = () => {
        if (canSubmit && !isSubmitting) {
            setSubmitting(true);
            
            axios.post(`${config.baseUrl}/api/pos/store`, {
                customer_id: customer?.id,
                items: items,
                order_type: orderType,
                payment_method: paymentMethod,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                let theSales = res.sales;
                setSales(theSales);
                setDone(true);
                setPrinting(true);
            })
            .catch(err => {
                console.error(err);
                
            })
            .finally(() => setSubmitting(false));
        }
    }

    if (isSelectingCustomer) {
        return <Customer 
            user={user} token={token}
            customer={customer} setCustomer={setCustomer}
            setSelectingCustomer={setSelectingCustomer}
        />
    }
    
    return (
        <React.Fragment>
            <Inline style={styles.header}>
                <Inline gap={8} style={styles.header_side} onPress={() => setViewing('product')}>
                    <Ionicons name="arrow-back-outline" />
                    <Text size={11}>Kembali</Text>
                </Inline>
                <Text color={config.colors.slate[700]} weight="600SemiBold" align="center" style={{flexGrow: 1}}>Ringkasan</Text>
                <View style={styles.header_side} />
            </Inline>
            <ScrollView contentContainerStyle={styles.container}>
                <Inline>
                    <View style={{flexGrow: 1, gap: 4}}>
                        <Text size={11}>Pelanggan :</Text>
                        <Text>{customer === null ? 'Belum dipilih' : customer.name}</Text>
                    </View>
                    <Pressable onPress={() => setSelectingCustomer(true)}>
                        <Text color={config.colors.primary} weight="500Medium">{customer === null ? 'Pilih' : 'Ganti'}</Text>
                    </Pressable>
                </Inline>
                
                <View style={{gap: 10}}>
                    <Text size={11}>Item(s) :</Text>
                    {
                        items.length === 0 &&
                        <Inline>
                            <Text style={{flexGrow: 1}}>Belum ada produk.</Text>
                            <Pressable onPress={() => setViewing('product')}>
                                <Text color={config.colors.primary} weight="500Medium">Pilih Produk</Text>
                            </Pressable>
                        </Inline>
                    }
                    <View style={{gap: 20}}>
                        {
                            items.map((item, i) => (
                                <View key={i} style={{gap: 10}}>
                                    <Inline gap={20}>
                                        {
                                            item.images.length === 0 ?
                                            <View style={{...styles.product_image, backgroundColor: '#eee'}}>
                                                <Ionicons name="image-outline" size={24} color={config.colors.slate[500]} />
                                            </View>
                                            :
                                            <Image 
                                                source={{uri: `${config.baseUrl}/storage/product_images/${item.images[0]?.filename}`}}
                                                style={styles.product_image}
                                            />
                                        }
                                        <View style={{flexGrow: 1,gap: 8}}>
                                            <Text weight="600SemiBold" color={config.colors.slate[700]}>{item.name}</Text>
                                            <Inline>
                                                <TouchableOpacity style={styles.qty_btn} onPress={() => changeQty('decrease', i)}>
                                                    <Ionicons name={item.quantity === 1 ? "trash-outline" : "remove-outline"} color={config.colors.red[500]} size={16} />
                                                </TouchableOpacity>
                                                <Text>{item.quantity}</Text>
                                                <TouchableOpacity style={styles.qty_btn} onPress={() => changeQty('increase', i)}>
                                                    <Ionicons name="add-outline" size={16} />
                                                </TouchableOpacity>
                                            </Inline>
                                        </View>
                                        <Text size={14} weight="600SemiBold" color={config.colors.slate[700]}>
                                            {Currency(item.total_price).encode()}
                                        </Text>
                                    </Inline>
                                    {
                                        item.addons.length > 0 &&
                                        item.addons.map((addon, a) => (
                                            <Inline key={a} gap={10}>
                                                <View style={{flexGrow: 1,gap: 3}}>
                                                    <Text size={14} color={config.colors.slate[700]}>{addon.name}</Text>
                                                    <Inline gap={10}>
                                                        <TouchableOpacity style={styles.qty_btn} onPress={() => changeAddonQty('decrease', i, a)}>
                                                            <Ionicons name={addon.quantity === 1 ? "trash-outline" : "remove-outline"} color={config.colors.red[500]} size={14} />
                                                        </TouchableOpacity>
                                                        <Text>{addon.quantity}</Text>
                                                        <TouchableOpacity style={styles.qty_btn} onPress={() => changeAddonQty('increase', i, a)}>
                                                            <Ionicons name="add-outline" size={14} />
                                                        </TouchableOpacity>
                                                    </Inline>

                                                </View>
                                                <Text size={12}>{Currency(addon.total_price).encode()}</Text>
                                            </Inline>
                                        ))
                                    }
                                    <Inline style={styles.item_summary}>
                                        <Text size={12} style={{flexGrow: 1}}>Total :</Text>
                                        <Text size={14} weight="600SemiBold" color={config.colors.primary}>{Currency(item.grand_total).encode()}</Text>
                                    </Inline>
                                </View>
                            ))
                        }
                    </View>
                    <View style={{height: 20}} />
                    <View style={{gap: 10}}>
                        <Text size={12}>Tipe Pesanan</Text>
                        <View style={{flexGrow: 1}}>
                            <Toggle
                                options={['OFFLINE', 'ONLINE']}
                                value={orderType} setValue={setOrderType}
                            />
                        </View>
                    </View>
                    {
                        orderType === "OFFLINE" &&
                        <View style={{gap: 10}}>
                            <Text size={12}>Pembayaran</Text>
                            <View style={{flexGrow: 1}}>
                                <Toggle
                                    options={['CASH', 'QRIS']}
                                    value={paymentMethod} setValue={setPaymentMethod}
                                />
                            </View>
                        </View>
                    }
                    <View style={{height: 100}} />
                </View>
            </ScrollView>
            <BlurView style={styles.bottom} intensity={60}>
                <LinearGradient 
                    colors={["rgba(255, 255, 255, 0.35)", "rgba(255, 255, 255, 0.2)"]}
                    style={styles.bottom_inner}
                >
                    <Inline style={{borderRadius: 12}}>
                        <View style={{flexGrow: 1}}>
                            <Text size={11}>Total :</Text>
                            <Text size={16} weight="600SemiBold" color={config.colors.primary}>
                                {Currency(
                                    items.reduce((sum, item) => sum + item.grand_total, 0)
                                ).encode()}
                            </Text>
                        </View>
                        <TouchableOpacity style={{
                            ...styles.button,
                            opacity: canSubmit ? 1 : 0.4
                        }} onPress={submit}>
                            <Text size={11} weight="600SemiBold" color="#fff">Submit</Text>
                        </TouchableOpacity>
                    </Inline>
                </LinearGradient>
            </BlurView>

            <BottomSheet isVisible={isDone} onClose={() => {
                setItems([]);
                setViewing('product');
                setDone(false);
                setSales(null);
            }}>
                <View style={{alignItems: 'center', gap: 20}}>
                    <Circle size={48} color={config.colors.green[500]}>
                        <Ionicons name="checkmark" color={'#fff'} size={24} />
                    </Circle>
                    <Text>Pesanan Berhasil Dibuat!</Text>
                </View>
                <Inline justifyContent="center" style={{marginTop: 30}} gap={15}>
                    <Inline alignItems="center" justifyContent="center" style={styles.circle_btn} onPress={() => {
                        setItems([]);
                        setViewing('product');
                        setDone(false);

                        navigation.navigate('SalesDetailPOS', {
                            salesParam: sales,
                        })
                    }}>
                        <Ionicons name="document-text-outline" size={24} />
                    </Inline>
                    <Inline alignItems="center" justifyContent="center" style={styles.circle_btn} onPress={() => {
                        setPrinting(true);
                    }}>
                        <Ionicons name="print-outline" size={24} />
                    </Inline>
                    <Inline alignItems="center" justifyContent="center" style={{...styles.circle_btn, backgroundColor: config.colors.whatsapp, borderColor: config.colors.whatsapp}} onPress={() => {
                        // setPrinting(true);
                        buildWALink(sales)
                    }}>
                        <Ionicons name="logo-whatsapp" size={24} color={'#fff'} />
                    </Inline>
                    <Inline alignItems="center" justifyContent="center" style={{...styles.circle_btn, width: 'auto',paddingHorizontal: 20,backgroundColor: config.colors.primary, borderColor: config.colors.primary}} gap={10} onPress={() => {
                        setItems([]);
                        setViewing('product');
                        setDone(false);
                        setSales(null);
                    }}>
                        <Ionicons name="add-outline" size={24} color={'#fff'} />
                        <Text size={13} weight="600SemiBold" color="#fff">Pesanan</Text>
                    </Inline>
                </Inline>
            </BottomSheet>

            {
                isPrinting &&
                <Print sales={sales} isPrinting={isPrinting} setPrinting={setPrinting} />
            }
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        flexGrow: 1,
        backgroundColor: '#fff',
        gap: 20,
    },
    product_image: {
        width: 64,
        height: 64,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },
    qty_btn: {
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
    },
    item_summary: {
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        paddingTop: 10,
    },
    box: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        borderRadius: 12,
        marginTop: 20,
    },
    bottom: {
        position: 'absolute',
        bottom: 25,left: 20,right: 20,
        borderRadius: 12,
        overflow: 'hidden'
    },
    bottom_inner: {
        padding: 20,
        borderRadius: 12,
    },
    button: {
        padding: 10,
        paddingHorizontal: 16,
        borderRadius: 99,
        backgroundColor: config.colors.primary,
    },
    header: {
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        padding: 20,
        paddingTop: 25,
        backgroundColor: '#fff',
    },
    header_side: {
        width: '25%',
    },
    circle_btn: {
        width: 56,
        height: 56,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 999,
    }
})

export default Summary