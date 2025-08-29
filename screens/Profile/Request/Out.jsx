import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { Inline, Text } from "ripal-ui";
import config from "../../../ripal-ui.config";
import { Ionicons } from "@expo/vector-icons";

const In = ({requests}) => {
    return (
        <>
            <Text size={11}>Yang diminta cabang ini dari cabang lain</Text>
            { requests.map((item, i) => (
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
                            <Text size={11} weight="600SemiBold">{item.provider_branch.name}</Text>
                        </Inline>
                    </View>
                    <Inline gap={4}>
                        <Text size={11}>Diminta :</Text>
                        <Text size={11} weight="600SemiBold" color={config.colors.primary}>{item.quantity}</Text>
                    </Inline>
                </Inline>
            ))}
        </>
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

export default In;