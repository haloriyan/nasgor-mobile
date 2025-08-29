import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl, ActivityIndicator } from "react-native";
import { Button, Inline, Input, Text, Table, Row, Cell, Switch } from "ripal-ui";
import Currency from "../../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../../lib/AsyncStorage";
import axios from "axios";
import config from "../../../ripal-ui.config";
import dayjs from "dayjs";
import EditNotes from "./EditNotes";
import EditSupplier from "./EditSupplier";
import AddProduct from "./AddProduct";
import RemoveProduct from "./RemoveProduct";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

const PurchasingDetail = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const { purchasingParam, suppliers } = route.params;
    const [purchasing, setPurchasing] = useState(purchasingParam);
    const [more, showMore] = useState(true);
    const [isPublishing, setPublishing] = useState(false);

    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [item, setItem] = useState(null);

    const [isEditingNotes, setEditingNotes] = useState(false);
    const [isEditingSupplier, setEditingSupplier] = useState(false);
    const [isAddingProduct, setAddingProduct] = useState(false);
    const [isRemovingProduct, setRemovingProduct] = useState(false);

    const [storeMovement, setStoreMovement] = useState(false);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
        
    }, [token]);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null ) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/purchasing/${purchasing.id}/detail`)
            .then(response => {
                let res = response.data;
                setLoading(false);
                setPurchasing(res.purchasing);
            })
        }
    }, [isLoading, triggerLoading, token]);

    const refresh = () => {
        setLoading(true);
        setTriggerLoading(true);
    }
    const publish = () => {
        console.log('publishing');
        
        axios.post(`${config.baseUrl}/api/purchasing/${purchasing.id}/publish`, {
            store_movement: storeMovement,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            navigation.goBack();
        })
        .catch(err => {
            console.error(err);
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
            }} bounces={false} refreshControl={
                <RefreshControl refreshing={isLoading} onRefresh={refresh} />
            }>
                <Inline>
                    <Button circle accent="secondary" style={{paddingHorizontal: 0}} color="#ddd" onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={20} />
                    </Button>
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={11}>Pembelian</Text>
                        <Text size={16} weight="500Medium" color="#444">{purchasing.label}</Text>
                    </View>
                </Inline>

                <View style={styles.box}>
                    <Inline style={styles.box_title}>
                        <MaterialIcons name="local-shipping" color={config.colors.slate[500]} size={18} />
                        <Text weight="500Medium" color={config.colors.slate[500]} style={{flexGrow: 1}}>Supplier</Text>
                        {
                            purchasing.status === "DRAFT" &&
                            <Pressable onPress={() => setEditingSupplier(true)}>
                                <Text size={13} color={config.colors.primary} weight="600SemiBold">Edit</Text>
                            </Pressable>
                        }
                    </Inline>
                    <View style={styles.box_content}>
                        <Inline>
                            <Image style={styles.supplier_icon} source={{uri: `${config.baseUrl}/storage/supplier_photos/${purchasing.supplier.photo}`}} />
                            <Text weight="600SemiBold" color={config.colors.slate[700]}>{purchasing.supplier.name}</Text>
                        </Inline>
                        <View />
                        <Inline gap={15}>
                            <Ionicons name="person-outline" />
                            <Text size={11}>PIC</Text>
                            <Text size={12} color={config.colors.slate[700]} align="right" style={{flexGrow: 1}}>
                                {purchasing.supplier.pic_name}
                            </Text>
                        </Inline>
                        <Inline gap={15}>
                            <Ionicons name="call-outline" />
                            <Text size={11}>No. Telepon</Text>
                            <Text size={12} color={config.colors.slate[700]} align="right" style={{flexGrow: 1}}>
                                {purchasing.supplier.phone}
                            </Text>
                        </Inline>
                        <Inline gap={15}>
                            <Ionicons name="mail-outline" />
                            <Text size={11}>Email</Text>
                            <Text size={12} color={config.colors.slate[700]} align="right" style={{flexGrow: 1}}>
                                {purchasing.supplier.email}
                            </Text>
                        </Inline>
                    </View>
                </View>

                <Table>
                    <Row>
                        <Cell>Produk</Cell>
                        <Cell>Harga</Cell>
                        <Cell>Quantity</Cell>
                        <Cell>Total</Cell>
                        <Cell></Cell>
                    </Row>
                    {
                        purchasing.items.map((item, i) => (
                            <Row key={i}>
                                <Cell>
                                    <Inline gap={5}>
                                        <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${item.product.images[0]?.filename}`}} />
                                        <Text size={11}>{item.product.name}</Text>
                                    </Inline>
                                </Cell>
                                <Cell>
                                    <Text size={12}>{Currency(item.price).encode()}</Text>
                                </Cell>
                                <Cell>
                                    <Text size={12}>{item.quantity}</Text>
                                </Cell>
                                <Cell>
                                    <Text size={12}>{Currency(item.total_price).encode()}</Text>
                                </Cell>
                                <Cell>
                                {
                                    purchasing.status === "DRAFT" &&
                                    <Pressable onPress={() => {
                                        setItem(item);
                                        setRemovingProduct(true);
                                    }}>
                                        <Ionicons name="trash-outline" color={config.colors.red[500]} size={20} />
                                    </Pressable>
                                }
                            </Cell>
                            </Row>
                        ))
                    }
                </Table>

                { purchasing.status === "DRAFT" &&
                    <Inline justifyContent="flex-end">
                        <Inline gap={10} onPress={() => setAddingProduct(true)}>
                            <Ionicons name="add-outline" color={config.colors.primary} size={20} />
                            <Text color={config.colors.primary} weight="600SemiBold">Produk</Text>
                        </Inline>
                    </Inline>
                }

                <View />

                {/* <Inline justifyContent="center">
                    <Pressable onPress={() => showMore(!more)}>
                        <Text size={11}>{more ? 'Sembunyikan' : 'Tampilkan Lainnya'}</Text>
                    </Pressable>
                </Inline> */}

                {
                    more &&
                    <>
                        <View style={styles.box}>
                        <Inline style={styles.box_title}>
                            <Ionicons name="create-outline" color={config.colors.slate[500]} size={18} />
                            <Text weight="500Medium" color={config.colors.slate[500]} style={{flexGrow: 1}}>Catatan</Text>
                            {
                                purchasing.status === "DRAFT" &&
                                <Pressable onPress={() => setEditingNotes(true)}>
                                    <Text size={13} color={config.colors.primary} weight="600SemiBold">Edit</Text>
                                </Pressable>
                            }
                        </Inline>
                        <View style={styles.box_content}>
                            <Text>{purchasing.notes}</Text>
                        </View>
                    </View>

                    <View style={styles.box}>
                        <Inline style={styles.box_title}>
                            <Ionicons name="sync-outline" color={config.colors.slate[500]} size={18} />
                            <Text weight="500Medium" color={config.colors.slate[500]}>Log</Text>
                        </Inline>
                        <View style={styles.box_content}>
                            <Text size={11}>Dibuat</Text>
                            <Inline gap={10}>
                                <Ionicons name="person-outline" />
                                <Text size={13} color={config.colors.slate[700]}>{purchasing.staff.name}</Text>
                            </Inline>
                            <Inline gap={10}>
                                <Ionicons name="time-outline" />
                                <Text size={13} color={config.colors.slate[700]}>{dayjs(purchasing.created_at).format('DD MMMM YYYY, HH:mm')}</Text>
                            </Inline>
                            <View />
                            <Text size={11}>Diperbarui</Text>
                            <Inline gap={10}>
                                <Ionicons name="time-outline" />
                                <Text size={13} color={config.colors.slate[700]}>{dayjs(purchasing.updated_at).format('DD MMMM YYYY, HH:mm')}</Text>
                            </Inline>
                            <View />
                            {
                                purchasing.received_at !== null &&
                                <>
                                <Text size={11}>Diterima</Text>
                                <Inline gap={10}>
                                    <Ionicons name="person-outline" />
                                    <Text size={13} color={config.colors.slate[700]}>{purchasing.receiver.name}</Text>
                                </Inline>
                                <Inline gap={10}>
                                    <Ionicons name="time-outline" />
                                    <Text size={13} color={config.colors.slate[700]}>{dayjs(purchasing.received_at).format('DD MMMM YYYY, HH:mm')}</Text>
                                </Inline>
                                </>
                            }
                        </View>
                    </View>
                    </>
                }
                
            </KeyboardAwareScrollView>

            {
                isEditingNotes &&
                <EditNotes purchasing={purchasing} isEditing={isEditingNotes} setEditing={setEditingNotes} refresh={refresh} />
            }
            {
                isEditingSupplier &&
                <EditSupplier purchasing={purchasing} isEditing={isEditingSupplier} setEditing={setEditingSupplier} refresh={refresh} suppliers={suppliers} />
            }
            {
                isAddingProduct &&
                <AddProduct purchasing={purchasing} isEditing={isAddingProduct} setEditing={setAddingProduct} refresh={refresh} token={token} />
            }
            {
                isRemovingProduct &&
                <RemoveProduct purchasing={purchasing} isEditing={isRemovingProduct} setEditing={setRemovingProduct} refresh={refresh} item={item} />
            }
            
            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">{purchasing.label}</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>

            {
                purchasing.status === "DRAFT" &&
                <>
                    <View style={{height: 50}} />
                    <BlurView style={styles.bottom} intensity={60}>
                        <LinearGradient 
                            colors={["rgba(255, 255, 255, 0.35)", "rgba(255, 255, 255, 0.2)"]}
                            style={styles.bottom_inner}
                        >
                            <Inline style={{borderRadius: 12}}>
                                <View style={{flexGrow: 1, gap: 5}}>
                                    <Text size={11}>Tambah ke Stok Masuk?</Text>
                                    <Switch active={storeMovement} onChange={() => setStoreMovement(!storeMovement)} size={18} />
                                </View>
                                <TouchableOpacity style={{
                                    ...styles.button,
                                    // opacity: canSubmit ? 1 : 0.4
                                }} onPress={publish}>
                                    <Text size={11} weight="600SemiBold" color="#fff">Terbitkan</Text>
                                </TouchableOpacity>
                            </Inline>
                        </LinearGradient>
                    </BlurView>
                </>
            }

            {
                purchasing.status === "DRAFT" &&
                <TouchableOpacity style={styles.fab} onPress={publish}>
                    {
                        isPublishing ?
                        <ActivityIndicator color={'#fff'} size={18} />
                        :
                        <Text size={11} weight="600SemiBold" color="#fff">Terbitkan</Text>
                    }
                </TouchableOpacity>
            }
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingTop: 25,
        // flexGrow: 1,
        backgroundColor: '#fff',
        gap: 40,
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
    box: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
    },
    box_title: {
        padding: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    box_content: {
        padding: 20,
        gap: 10,
    },
    supplier_icon: {
        width: 48,
        height: 48,
        borderRadius: 8,
    },
    product_image: {
        width: 32,
        height: 32,
        borderRadius: 7,
    },
    fab: {
        position: 'absolute',
        bottom: 20,right: 20,
        backgroundColor: config.colors.green[500],
        padding: 8,
        paddingHorizontal: 15,
        borderRadius: 88
    },
    bottom: {
        position: 'absolute',
        bottom: 0,left: 0,right: 0,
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
    }
})

export default PurchasingDetail;