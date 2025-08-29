import React, { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Button, Inline, Text } from "ripal-ui";
import config from "../../../ripal-ui.config";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const In = ({requests, token, acc, carts, refresh = null}) => {
    const rej = (id) => {
        axios.get(`${config.baseUrl}/api/minta/${id}/reject`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            if (refresh !== null) {
                refresh();
            }
        })
    }

    return (
        <>
            <Text size={11}>Yang diminta oleh cabang lain dari sini</Text>
            { requests.map((item, i) => {
                let inCart = carts.findIndex(cart => cart.id === item.id) >= 0;
                if (!inCart) {
                    return (
                        <Inline gap={10} key={i}>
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
                                <Text size={11} weight="600SemiBold" color={config.colors.primary}>{item.quantity}</Text>
                            </Inline>
                            <Inline gap={10}>
                                <Button height={36} color="red" style={{borderRadius: 8,paddingHorizontal: 14}} onPress={() => rej(item.id)}>
                                    <Ionicons name="close-outline" color={'#fff'} size={16} />
                                </Button>
                                <Button height={36} color="green" style={{borderRadius: 8,paddingHorizontal: 14}} onPress={() => acc(item)}>
                                    <Ionicons name="checkmark-outline" color={'#fff'} size={16} />
                                </Button>
                            </Inline>
                        </Inline>
                    )
                }
            })}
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