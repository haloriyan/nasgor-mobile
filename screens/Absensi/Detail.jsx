import React from "react";
import { Image, ImageBackground, ScrollView, StyleSheet, View } from "react-native";
import { Inline, Separator, Text } from "ripal-ui";
import config from "../../ripal-ui.config";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";

const Detail = ({navigation, route}) => {
    const { item } = route.params;

    const formatDivision = (a, b) => {
        const result = a / b;
        return result % 1 === 0 ? result.toString() : result.toFixed(2).replace(/\.?0+$/, '');
    }

    return (
        <React.Fragment>
            <ScrollView contentContainerStyle={styles.container}>
                <Inline gap={15}>
                    <Ionicons name="storefront-outline" size={18} color={config.colors.slate[500]} />
                    <Text style={{flexGrow: 1}} size={11}>Cabang</Text>
                    <Text weight="600SemiBold" color={config.colors.slate[700]}>{item.branch.name}</Text>
                </Inline>
                <Inline gap={15}>
                    <Ionicons name="calendar-outline" size={18} color={config.colors.slate[500]} />
                    <Text style={{flexGrow: 1}} size={11}>Tanggal</Text>
                    <Text weight="600SemiBold" color={config.colors.slate[700]}>{dayjs(item.created_at).format('DD MMMM YYYY')}</Text>
                </Inline>
                <View style={styles.line} />
                <Text size={11}>Masuk</Text>
                <View>
                    <Image source={{uri: `${config.baseUrl}/storage/check_in_images/${item.in_photo}`}} style={{
                        width: '100%',
                        aspectRatio: 1,
                        borderRadius: 12,
                        backgroundColor: '#eee',
                    }} />
                    <Inline style={styles.image_content}>
                        <Inline style={styles.chip} gap={6}>
                            <Ionicons name="time-outline" />
                            <Text size={10}>{dayjs(item.out_at).format('HH:mm')}</Text>
                        </Inline>
                    </Inline>
                </View>

                <Text size={11}>Keluar</Text>
                <View>
                    <Image source={{uri: `${config.baseUrl}/storage/check_in_images/${item.out_photo}`}} style={{
                        width: '100%',
                        aspectRatio: 1,
                        borderRadius: 12,
                        backgroundColor: '#eee',
                    }} />
                    <Inline style={styles.image_content}>
                        <Inline style={styles.chip} gap={6}>
                            <Ionicons name="time-outline" />
                            <Text size={10}>{dayjs(item.out_at).format('HH:mm')}</Text>
                        </Inline>
                    </Inline>
                </View>

                <View style={styles.line} />
                <Inline gap={15}>
                    <Ionicons name="calendar-outline" size={18} color={config.colors.slate[500]} />
                    <Text style={{flexGrow: 1}} size={11}>Durasi</Text>
                    <Text weight="600SemiBold" color={config.colors.slate[700]}>{formatDivision(item.duration, 60)} jam</Text>
                </Inline>
            </ScrollView>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#fff',
        flexGrow: 1,
        gap: 20,
    },
    line: {
        height: 1,
        borderTopWidth: 1,
        borderTopColor: '#ddd',
    },
    image_content: {
        position: 'absolute',
        top: 20,right: 20,
    },
    chip: {
        backgroundColor: '#fff',
        padding: 10,
        paddingHorizontal: 14,
        borderRadius: 99,
    }
});

export default Detail;