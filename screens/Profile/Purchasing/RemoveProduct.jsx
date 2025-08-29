import React, { useEffect, useState } from "react";
import { Button, Dialog, Inline, Input, Text } from "ripal-ui";
import config from "../../../ripal-ui.config";
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { Dropdown } from "react-native-element-dropdown";
import { useDebounce } from "use-debounce";

const RemoveProduct = ({ purchasing, item, isEditing, setEditing, refresh, token }) => {
    const [canSubmit, setCanSubmit] = useState(true);
    const [isSubmitting, setSubmitting] = useState(false);

    const submit = () => {
        if (canSubmit && !isSubmitting) {
            setSubmitting(true);
            
            axios.post(`${config.baseUrl}/api/purchasing/${purchasing.id}/remove-product/${item.id}`)
            .then(response => {
                refresh();
                setEditing(false);
            })
            .catch(err => console.error(err))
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

                <Text>Yakin ingin menghapus {item.product.name} dari daftar produk?</Text>

                {isSubmitting ? (
                    <ActivityIndicator />
                ) : (
                    <Inline justifyContent="flex-end" style={styles.action}>
                        <Button height={42} color={config.colors.slate[200]} onPress={() => setEditing(false)}>
                            <Text>Batal</Text>
                        </Button>
                        <Button height={42} color="red" onPress={submit}>
                            Hapus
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

export default RemoveProduct;
