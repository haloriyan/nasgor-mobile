import React, { useEffect, useState } from "react";
import { Dimensions, Image, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { Inline, Text, BottomSheet, Button } from "ripal-ui";
import config from "../../ripal-ui.config";
import Currency from "../../lib/Currency";
import { Ionicons } from "@expo/vector-icons";

const ProductDetail = ({product, showDetail, setShowDetail, items, setItems}) => {
    const [selectedPrice, setSelectedPrice] = useState(null);
    const [quantity, setQuantity] = useState(0);
    const [canSubmit, setCanSubmit] = useState(false);
    const [addons, setAddons] = useState([]);

    useEffect(() => {
        if (quantity > 0 && selectedPrice !== null) {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    }, [quantity, selectedPrice]);

    const submit = () => {
        if (canSubmit) {
            let theItems = [...items];
            let theProduct = {...product};
            let price = selectedPrice.value;

            theProduct['quantity'] = quantity;
            theProduct['price'] = price;
            theProduct['total_price'] = price * quantity;

            let additionalPrice = 0;
            addons.map((addon) => {
                additionalPrice += addon.total_price;
            });
            theProduct['addons'] = addons;
            theProduct['additional_price'] = additionalPrice;
            theProduct['grand_total'] = theProduct['total_price'] + additionalPrice;

            theItems.push(theProduct); // Always push new item

            setItems(theItems);
            setShowDetail(false);
        }
    };
    const submitOri = () => {
        if (canSubmit) {
            let theItems = [...items];
            let theProduct = {...product};
            // let index = items.findIndex(item => item.id === product.id);
            let price = selectedPrice.value;

            theProduct['quantity'] = quantity;
            theProduct['price'] = price;
            theProduct['total_price'] = price * quantity;

            let additionalPrice = 0;
            addons.map((addon, a) => {
                additionalPrice += addon.total_price;
            });
            theProduct['addons'] = addons;
            theProduct['additional_price'] = additionalPrice;
            theProduct['grand_total'] = theProduct['total_price'] + additionalPrice;

            theItems.push(theProduct);
            
            setItems(theItems);
            setShowDetail(false);
        }
    }

    const changeQty = (action) => {
        if (action === "increase") {
            setQuantity(quantity + 1);
        } else {
            if (quantity > 0) {
                setQuantity(quantity - 1);
            }
        }
    }

    const changeAddonQty = (action, addon) => {
        let theAddons = [...addons];
        let index = addons.findIndex(item => item.id === addon.id);
        if (index >= 0) {
            if (action === "increase") {
                theAddons[index]['quantity'] += 1;
                theAddons[index]['total_price'] = theAddons[index]['quantity'] * theAddons[index]['price'];
            } else {
                if (theAddons[index].quantity > 1) {
                    theAddons[index]['quantity'] -= 1;
                    theAddons[index]['total_price'] = theAddons[index]['quantity'] * theAddons[index]['price'];
                } else {
                    theAddons.splice(index, 1);
                }
            }
        } else {
            let theAddon = {...addon};
            theAddon['quantity'] = 1;
            theAddon['total_price'] = addon.price;
            theAddons.push(theAddon);
        }
        
        setAddons(theAddons);
    }

    return (
        <BottomSheet isVisible={showDetail} onClose={() => setShowDetail(false)}>
            <View style={{gap: 10}}>
                
                {
                    product.images.length > 0 ?
                    <Image 
                        source={{uri: `${config.baseUrl}/storage/product_images/${product.images[0]?.filename}`}}
                        style={styles.product_image}
                    />
                    :
                    <View style={{
                        ...styles.product_image,
                        backgroundColor: '#eee',
                    }}>
                        <Ionicons name="image-outline" size={48} color={config.colors.slate[500]} />
                    </View>
                }
                <View />
                <Inline>
                    <Text size={16} color={config.colors.slate[700]} weight="600SemiBold" style={{flexGrow: 1}}>{product.name}</Text>
                    <Dropdown
                        style={styles.dropdown}
                        data={product.prices}
                        labelField="label"
                        valueField="value"
                        value={selectedPrice}
                        renderItem={item => (
                            <Inline style={{padding: 15}} gap={8}>
                                <Text size={12}>{item.label}</Text>
                                <Text size={12}>-</Text>
                                <Text size={12} weight="500Medium">{Currency(item.value).encode()}</Text>
                            </Inline>
                        )}
                        onChange={(item) => setSelectedPrice(item)}
                        selectedTextStyle={{ color: '#ffffff00', height: 0 }}
                        placeholderStyle={{color: '#ffffff00', height: 0 }}
                        renderLeftIcon={() =>
                            selectedPrice ? (
                                <Inline gap={8}>
                                    <Text size={12}>{selectedPrice.label}</Text>
                                    <Text size={12}>-</Text>
                                    <Text size={12} weight="500Medium">{Currency(selectedPrice.value).encode()}</Text>
                                </Inline>
                            ) : (
                                <Text size={12}>Pilih Harga</Text>
                            )
                        }
                    />
                </Inline>

                {
                    selectedPrice !== null &&
                    <Inline style={styles.qty_area}>
                        <TouchableOpacity style={styles.qty_btn} onPress={() => changeQty('decrease')}>
                            <Ionicons name="remove-outline" size={18} color={config.colors.slate[500]} />
                        </TouchableOpacity>
                        <TextInput style={styles.qty_input} value={quantity.toString()} />
                        <TouchableOpacity style={styles.qty_btn} onPress={() => changeQty('increase')}>
                            <Ionicons name="add-outline" size={18} color={config.colors.primary} />
                        </TouchableOpacity>
                    </Inline>
                }

                <View />

                {
                    product.addons.map((add, a) => {
                        let index = addons.findIndex(item => item.id === add.addon.id);
                        return (
                            <Inline key={a} gap={10}>
                                <Text size={12} color={config.colors.slate[700]} style={{flexGrow: 1}}>{add.addon.name}</Text>
                                <Inline gap={20}>
                                    {
                                        index >= 0 &&
                                        <>
                                        <TouchableOpacity style={styles.qty_addon_btn} onPress={() => changeAddonQty('decrease', add.addon)}>
                                            <Ionicons name={addons[index].quantity === 1 ? "trash-outline" : "remove-outline"} size={16} color={config.colors.red[500]} />
                                        </TouchableOpacity>
                                        <TextInput value={addons[index].quantity.toString()} />
                                        </>
                                    }
                                    <TouchableOpacity style={styles.qty_addon_btn} onPress={() => changeAddonQty('increase', add.addon)}>
                                        <Ionicons name="add-outline" size={16} color={config.colors.primary} />
                                        {
                                            index < 0 &&
                                            <Text size={11}>Addon</Text>
                                        }
                                    </TouchableOpacity>
                                </Inline>
                            </Inline>
                        )
                    })
                }

                <View />

                <Button style={{
                    opacity: canSubmit ? 1 : 0.4,
                }} onPress={submit}>Tambahkan</Button>
            </View>
        </BottomSheet>
    )
}

const styles = StyleSheet.create({
    dropdown: {
        padding: 10,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        // width: 45 / 100 * Dimensions.get('screen'),
        flexGrow: 1
    },
    qty_area: {
        // borderWidth: 1,
        // borderColor: '#ddd',
        padding: 5,
        borderRadius: 8,
        backgroundColor: config.colors.slate[200],
    },
    qty_input: {
        flexGrow: 1,
        height: 42,
        textAlign: 'center',
    },
    qty_btn: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 10,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    qty_addon_btn: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 8,
        paddingHorizontal: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    product_image: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    }
})

export default ProductDetail;