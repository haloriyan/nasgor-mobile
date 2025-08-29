import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, Circle, Inline, Input, Text } from "ripal-ui";
import config from "../../../ripal-ui.config";
import { useDebouncedCallback } from "use-debounce";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "../../../lib/AsyncStorage";

const CreateRequest = ({navigation, route}) => {
    const { branches } = route.params;
    const [branch, setBranch] = useState(null);
    const [isLoading, setLoading] = useState(false);
    const [token, setToken] = useState(null);

    const [q, setQ] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const toRef = useRef(null);

    const [items, setItems] = useState([]);
    
    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);

    const debounce = useDebouncedCallback(() => {
        setLoading(true);
        axios.get(`${config.baseUrl}/api/product/search?q=${q}&branch_id=${branch.id}`)
        .then(response => {
            let res = response.data;
            setSearchResults(res.products);
        })
        .finally(() => setLoading(false))
    }, 1000);

    const chooseItem = (item) => {
        let theItems = [...items];
        let itemIndex = theItems.findIndex(data => data.id == item.id);
        if (itemIndex < 0) {
            theItems.push({
                ...item,
                max_quantity: item.quantity,
                quantity: 1,
            });
        } else {
            theItems.splice(itemIndex, 1);
        }
        setItems(theItems);
        
        if (toRef.current) {
            clearTimeout(toRef.current);
        }

        toRef.current = setTimeout(() => {
            setSearchResults([]);
            setQ('');
        }, 5000);
    }

    const changeQuantity = (index, action) => {
        let theItems = [...items];
        if (action === "increase") {
            if (theItems[index]['quantity'] < theItems[index]['max_quantity']) {
                theItems[index]['quantity'] += 1;
            }
        } else {
            if (theItems[index].quantity > 1) {
                theItems[index]['quantity'] -= 1;
            } else {
                theItems.splice(index, 1);
            }
        }
        
        setItems(theItems);
    }

    const submit = () => {
        axios.post(`${config.baseUrl}/api/minta/store`, {
            items, branch,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            navigation.goBack();
        })
    }

    return (
        <React.Fragment>
            <ScrollView contentContainerStyle={styles.container}>
                {
                    branch === null &&
                    <>
                        <Text>Minta dari Cabang...</Text>
                        <View style={{gap: 20}}>
                            { branches.map((brc, b) => (
                                <Inline key={b} style={{...styles.item, padding: 10}} onPress={() => setBranch(brc)}>
                                    <Text size={12}>{brc.name}</Text>
                                </Inline>
                            ))}
                        </View>
                    </>
                }
                {
                    branch !== null &&
                    <View style={{gap: 20}}>
                        <Inline>
                            <View style={{flexGrow: 1, gap: 4}}>
                                <Text size={11}>Minta dari</Text>
                                <Text weight="500Medium" color={config.colors.slate[700]}>{branch.name}</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                setBranch(null);
                                setItems([]);
                            }}>
                                <Text size={12} color={config.colors.primary}>Ganti</Text>
                            </TouchableOpacity>
                        </Inline>

                        <Input value={q} onChangeText={e => {
                            setQ(e);
                            if (e !== "") {
                                debounce();
                            }
                        }} placeholder="Cari Produk" right={<Ionicons name="search-outline" size={20} color={config.colors.slate[500]} />} />
                        <Inline gap={10} style={{flexWrap: 'wrap'}}>
                            { searchResults.map((item, i) => {
                                let hasAdded = items.findIndex(data => data.id === item.id) >= 0;
                                if (!hasAdded && item.quantity > 0) {
                                    return (
                                        <Inline key={i} style={{...styles.item, ...styles.item_product, borderColor: hasAdded ? config.colors.primary : '#ddd'}} gap={10} onPress={() => chooseItem(item)}>
                                            <Text size={11} color={hasAdded ? config.colors.primary : config.colors.slate[700]}>{item.name}</Text>
                                            <Ionicons name="add-outline" color={hasAdded ? config.colors.primary : config.colors.slate[700]} />
                                        </Inline>
                                    )
                                }
                            })}
                        </Inline>
                        {
                            isLoading && <ActivityIndicator />
                        }

                        <View style={{gap: 15}}>
                            { items.map((item, i) => (
                                <Inline key={i} gap={10}>
                                    { item.images.length === 0 ?
                                        <View style={styles.product_image}>
                                            <Ionicons name="image-outline" size={24} color={config.colors.slate[700]} />
                                        </View>
                                    :
                                        <Image style={styles.product_image} />
                                    }
                                    <View style={{flexGrow: 1,gap: 4}}>
                                        <Text>{item.name}</Text>
                                        <Inline gap={5}>
                                            <Text size={11}>Jumlah :</Text>
                                            <Text size={11} weight="700Bold" color={config.colors.slate[700]}>{item.quantity}</Text>
                                        </Inline>
                                    </View>
                                    <Inline gap={20}>
                                        <TouchableOpacity style={{...styles.item, ...styles.btn}} onPress={() => changeQuantity(i, 'decrease')}>
                                            <Ionicons name={item.quantity > 1 ? 'remove-outline' : 'trash-outline'} size={16} color={item.quantity > 1 ? config.colors.slate[600] : config.colors.red[500]} />
                                        </TouchableOpacity>
                                        <TouchableOpacity style={{...styles.item, ...styles.btn, opacity : item.quantity === item.max_quantity ? 0 : 1}} onPress={() => changeQuantity(i, 'increase')}>
                                            <Ionicons name="add-outline" size={16} color={config.colors.slate[700]} />
                                        </TouchableOpacity>
                                    </Inline>
                                </Inline>
                            ))}
                        </View>

                        {
                            items.length > 0 &&
                            <>
                                <View />
                                <Button onPress={submit}>Minta</Button>
                            </>
                        }

                    </View>
                }
            </ScrollView>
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
    item: {
        borderWidth: 0.5,
        borderColor: '#ddd',
        borderRadius: 12,
    },
    item_product: {
        padding: 8,
        paddingHorizontal: 14,
        borderRadius: 99
    },
    product_image: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: config.colors.slate[200],
        alignItems: 'center',
        justifyContent: 'center',
    },
    btn: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    }
})

export default CreateRequest