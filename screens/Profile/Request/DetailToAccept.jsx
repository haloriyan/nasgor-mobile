import React from "react";
import BottomSheet from "../../../components/BottomSheet";
import { Button, Inline, Text } from "ripal-ui";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import config from "../../../ripal-ui.config";
import { Ionicons } from "@expo/vector-icons";

const DetailToAccept = ({setShowDetail, carts, chooseItem, proceed}) => {
    return (
        <BottomSheet onClose={() => setShowDetail(false)}>
            <Inline>
                <View style={{flexGrow: 1, gap: 5}}>
                    <Text size={20} weight="600SemiBold" color={config.colors.slate[700]}>Detail</Text>
                    <Text size={11}>Daftar Produk yang Disetujui</Text>
                </View>
            </Inline>

            <View style={{marginTop: 20,gap: 15}}>
                { carts.map((item, i) => (
                    <Inline gap={15} key={i}>
                        {
                            item.product.images.length === 0 ?
                            <View style={styles.product_image}>
                                <Ionicons name="image-outline" size={20} color={config.colors.slate[600]} />
                            </View>
                            :
                            <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${item.product.images[0].filename}`}} />
                        }
                        <View style={{flexGrow: 1,gap: 5}}>
                            <Text>{item.product.name}</Text>
                            <Inline gap={6}>
                                <Ionicons name="storefront-outline" />
                                <Text size={11} weight="600SemiBold">{item.seeker_branch.name}</Text>
                            </Inline>
                        </View>
                        <Inline gap={4}>
                            <Text size={11}>Diminta :</Text>
                            <Text size={12} weight="600SemiBold" color={config.colors.primary}>{item.quantity}</Text>
                        </Inline>
                        <TouchableOpacity onPress={() => chooseItem(item)}>
                            <Text weight="600SemiBold" color={config.colors.red[500]}>Batal</Text>
                        </TouchableOpacity>
                    </Inline>
                )) }
            </View>

            <Button color="green" style={{marginTop: 25}} onPress={proceed}>Proses</Button>
        </BottomSheet>
    )
}

const styles = StyleSheet.create({
    product_image: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: config.colors.slate[200],
        alignItems: 'center',
        justifyContent: 'center',
    },
})

export default DetailToAccept