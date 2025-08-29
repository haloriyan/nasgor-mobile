import React, { useEffect, useState } from "react";
import { Button, Dialog, Inline, Input, Text } from "ripal-ui";
import config from "../../../ripal-ui.config";
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { Dropdown } from "react-native-element-dropdown";
import { useDebounce } from "use-debounce";

const AddProduct = ({ opname, isEditing, setEditing, refresh, token }) => {
    const [canSubmit, setCanSubmit] = useState(true);
    const [isSubmitting, setSubmitting] = useState(false);

    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm] = useDebounce(searchTerm, 400);
    const [loadingProducts, setLoadingProducts] = useState(false);

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        if (!debouncedSearchTerm || debouncedSearchTerm.length < 2) {
            setProducts([]);
            return;
        }

        setLoadingProducts(true);
        axios.get(`${config.baseUrl}/api/product/search?q=${debouncedSearchTerm}&branch_id=${opname.branch_id}`)
        .then((res) => {
            const mapped = res.data.products.map((item) => ({
                label: item.name,
                value: item.id,
                ...item,
            }));
            setProducts(mapped);
        })
        .catch((err) => {
            console.error("Product fetch failed:", err);
        })
        .finally(() => setLoadingProducts(false));
    }, [debouncedSearchTerm]);

    const submit = () => {
        if (canSubmit && !isSubmitting) {
            setSubmitting(true);
            axios.post(`${config.baseUrl}/api/opname/${opname.id}/add-product`, {
                quantity,
                product_ids: `[${product?.id}]`,
            })
            .then(response => {
                refresh();
                setEditing(false);
            })
            .finally(() => setSubmitting(false))
        }
    };

    return (
        <Dialog visible={isEditing} onDismiss={() => setEditing(false)}>
            <View style={{ gap: 20 }}>
                <Inline>
                    <Text
                        size={16}
                        weight="500Medium"
                        color={config.colors.slate[700]}
                        style={{ flexGrow: 1 }}
                    >
                        Tambah Produk
                    </Text>
                    <Pressable onPress={() => setEditing(false)}>
                        <Ionicons
                            name="close-outline"
                            size={24}
                            color={config.colors.slate[500]}
                        />
                    </Pressable>
                </Inline>

                {
                    product === null ?
                    <View style={{ zIndex: 999 }}>
                        <Dropdown
                            style={styles.dropdown}
                            data={products}
                            search
                            labelField="label"
                            valueField="value"
                            placeholder="Cari produk..."
                            searchPlaceholder="Ketik nama produk"
                            value={selectedProduct}
                            onChange={(item) => {
                                
                                setSelectedProduct(item);
                                setProduct(item);
                            }}
                            onChangeText={setSearchTerm}
                        />
                    </View>
                    :
                    <Inline>
                        <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${product?.images[0]?.filename}`}} />
                        <Text style={{flexGrow: 1}}>{product.name}</Text>
                        <Pressable onPress={() => setProduct(null)}>
                            <Text color={config.colors.red[500]} size={11}>Ganti</Text>
                        </Pressable>
                    </Inline>
                }

                <Input label="Quantity" value={quantity} onChangeText={e => setQuantity(e)} mode="numeric" />

                {isSubmitting ? (
                    <ActivityIndicator />
                ) : (
                    <Inline justifyContent="flex-end" style={styles.action}>
                        <Button height={42} color={config.colors.slate[200]} onPress={() => setEditing(false)}>
                            <Text>Batal</Text>
                        </Button>
                        <Button height={42} color="green" onPress={submit}>
                            Simpan
                        </Button>
                    </Inline>
                )}
            </View>
        </Dialog>
    );
};

const styles = StyleSheet.create({
    action: {
        paddingTop: 20,
    },
    dropdown: {
        height: 50,
        borderColor: "#ccc",
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: "#fff",
    },
    product_image: {
        width: 42,
        height: 42,
        borderRadius: 8,
    }
});

export default AddProduct;
