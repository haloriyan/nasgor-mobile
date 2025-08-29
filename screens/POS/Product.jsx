import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl, ImageBackground, Dimensions } from "react-native";
import { Button, Inline, Input, Text, BottomSheet } from "ripal-ui";
import Currency from "../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";
import { Dropdown } from "react-native-element-dropdown";
import ProductDetail from "./ProductDetail";

const Product = ({items, setItems, setViewing}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [product, setProduct] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [viewingCategory, setViewingCategory] = useState(null);
    const [isLandscape, setLandscape] = useState(
        Dimensions.get("window").width > Dimensions.get("window").height
    )

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);

    useEffect(() => {
        const onChange = ({ window }) => {
            setLandscape(window.width > window.height);
        };

        const subscription = Dimensions.addEventListener("change", onChange);
        return () => subscription?.remove?.();
    }, []);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/pos`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                setLoading(false);
                setCategories(res.categories);
            })
        }
    }, [isLoading, triggerLoading, token]);

    return (
        <React.Fragment>
            <View style={styles.header}>
                <Inline style={{paddingHorizontal: 20}}>
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={16} weight="500Medium" color="#444">Buat Pesanan</Text>
                    </View>
                </Inline>

                <View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 10}}>
                        <View /><View />
                        <Pressable onPress={() => setViewingCategory(null)} style={{
                            ...styles.chip,
                            backgroundColor: `${config.colors.primary}${viewingCategory === null ? 'ff' : '40'}`,
                        }}>
                            <Text size={12} weight="500Medium" color={viewingCategory === null ? "#fff" : config.colors.primary}>Semua</Text>
                        </Pressable>
                        { categories.map((cat, c) => {
                            if (cat.products.length > 0) {
                                return (
                                    <Pressable key={c} onPress={() => setViewingCategory(cat.id)} style={{
                                        ...styles.chip,
                                        backgroundColor: `${config.colors.primary}${cat.id === viewingCategory ? 'ff' : '40'}`,
                                    }}>
                                        <Text size={12} weight="500Medium" color={cat.id === viewingCategory ? "#fff" : config.colors.primary}>{cat.name}</Text>
                                    </Pressable>
                                )
                            }
                        })}
                        <View /><View />
                    </ScrollView>
                </View>
            </View>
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

                {
                    viewingCategory === null &&
                    categories.map((category, c) => {
                        if (category.products.length > 0) {
                            return (
                                <View key={c}>
                                    <Pressable style={styles.category_label}>
                                        <Text size={12} color={config.colors.slate[400]} weight="700Bold">{category.name}</Text>
                                    </Pressable>
                                    <View style={{padding: 20, gap: 20}}>
                                        { category.products.map((prod, p) => {
                                            let qty = items.filter(item => item.id === prod.id)[0]?.quantity ?? 0;

                                            return (
                                                <Inline key={p} onPress={() => {
                                                    setProduct(prod);
                                                    setShowDetail(true);
                                                }}>
                                                    {
                                                        prod.images.length === 0 ?
                                                        <View style={{...styles.product_image, backgroundColor: '#eee'}}>
                                                            <Ionicons name="image-outline" size={24} color={config.colors.slate[500]} />
                                                        </View>
                                                        :
                                                        <Image 
                                                            source={{uri: `${config.baseUrl}/storage/product_images/${prod.images[0]?.filename}`}}
                                                            style={styles.product_image}
                                                        />
                                                    }
                                                    <View style={{flexGrow: 1,gap: 6}}>
                                                        <Text weight="600SemiBold" color={config.colors.slate[700]} size={15}>{prod.name}</Text>
                                                        <Inline>
                                                            <View style={{...styles.quantity_label, backgroundColor: qty > 0 ? config.colors.primary : `${config.colors.primary}20`,}}>
                                                                <Text size={10} color={qty > 0 ? '#fff' : config.colors.primary} weight="700Bold">{qty} pcs</Text>
                                                            </View>
                                                        </Inline>
                                                    </View>
                                                </Inline>
                                            )
                                        }) }
                                    </View>
                                </View>
                            )
                        }
                    })
                }

                { categories.map((category, c) => {
                    if (viewingCategory === category.id) {
                        return (
                            <View key={c} style={{padding: 20, gap: 20}}>
                                {/* <Text>{JSON.stringify(viewingCategory)} {JSON.stringify(category.products.length)}</Text> */}
                                {
                                    category.products.map((prod, p) => {
                                        let qty = items.filter(item => item.id === prod.id)[0]?.quantity ?? 0;
                                        return (
                                            <Inline key={p} onPress={() => {
                                                setProduct(prod);
                                                setShowDetail(true);
                                            }}>
                                                {
                                                    prod.images.length === 0 ?
                                                    <View style={{...styles.product_image, backgroundColor: '#eee'}}>
                                                        <Ionicons name="image-outline" size={24} color={config.colors.slate[500]} />
                                                    </View>
                                                    :
                                                    <Image 
                                                        source={{uri: `${config.baseUrl}/storage/product_images/${prod.images[0]?.filename}`}}
                                                        style={styles.product_image}
                                                    />
                                                }
                                                <View style={{flexGrow: 1,gap: 6}}>
                                                    <Text weight="600SemiBold" color={config.colors.slate[700]} size={15}>{prod.name}</Text>
                                                    <Inline>
                                                        <View style={{...styles.quantity_label, backgroundColor: qty > 0 ? config.colors.primary : `${config.colors.primary}20`,}}>
                                                            <Text size={10} color={qty > 0 ? '#fff' : config.colors.primary} weight="700Bold">{qty} pcs</Text>
                                                        </View>
                                                    </Inline>
                                                </View>
                                            </Inline>
                                        )
                                    })
                                }
                            </View>
                        )
                    }
                })}

                <View style={{height: 60}} />
                
            </KeyboardAwareScrollView>
            
            {
                items.length > 0 &&
                <Button style={styles.fab} onPress={() => {
                    setViewing('summary');
                    
                    // navigation.navigate('Summary', {
                    //     itemsParam: items,
                    // });
                }}>
                    {/* <Ionicons name="bag-outline" size={20} color={'#fff'} /> */}
                    <View style={styles.cart_icon}>
                        <Feather name="shopping-cart" size={16} color={config.colors.primary} />
                    </View>
                    <Text color="#fff" weight="600SemiBold" style={{flexGrow: 1}}>{items.length} produk</Text>
                    <Ionicons name="arrow-forward-outline" color={'#fff'} size={20} />
                </Button>
            }

            {
                showDetail &&
                <ProductDetail
                    showDetail={showDetail} setShowDetail={setShowDetail}
                    product={product}
                    items={items} setItems={setItems}
                />
            }

            
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        // paddingTop: 25,
        flexGrow: 1,
        backgroundColor: '#fff',
        gap: 20,
    },
    header: {
        paddingTop: 25,
        paddingBottom: 20,
        backgroundColor: '#fff',
        gap: 20,
    },
    headerss:{ 
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 25,
        position: 'absolute',
        left: 0,right: 0,top: 0,
        shadowColor: '#ddd',
        shadowOpacity: 0.7,
        shadowRadius: 10,
    },
    category_label: {
        padding: 20,
        paddingBottom: 5,
    },
    product_image: {
        width: 76,
        height: 76,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },
    quantity_label: {
        padding: 5,
        paddingHorizontal: 12,
        borderRadius: 99,
    },
    fab: {
        position: 'absolute',
        bottom: 20,left: 20,right: 20,
        borderRadius: 12,
        justifyContent: 'flex-start',
        gap: 10,
        height: 56,
    },
    cart_icon: {
        height: 28,
        width: 28,
        backgroundColor: '#fff',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },
    chip: {
        padding: 8,
        paddingHorizontal: 15,
        borderRadius: 999,
    }
})

export default Product;