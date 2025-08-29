import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl, Dimensions } from "react-native";
import { Button, Cell, Inline, Input, Row, Text, Table } from "ripal-ui";
import Currency from "../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";
import { CandlestickChart } from "react-native-wagmi-charts";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import dayjs from "dayjs";

const DetailMovement = ({navigation, route}) => {
    const { product, startDateParam, endDateParam } = route.params;
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [candleData, setCandleData] = useState(null);
    const [startDate, setStartDate] = useState(dayjs(startDateParam));
    const [endDate, setEndDate] = useState(dayjs(endDateParam));
    const [movements, setMovements] = useState([]);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);

    useEffect(() => {
        if (isLoading && triggerLoading) {
            setTriggerLoading(false);
            
            axios.get(`${config.baseUrl}/api/movement/${product.id}?start_date=${startDate.format('YYYY-MM-DD')}&end_date=${endDate.format('YYYY-MM-DD')}`)
            .then(response => {
                let res = response.data;
                setLoading(false);
                setCandleData(res.candlestick);
                setMovements(res.movements);
            })
        }
    }, [isLoading, triggerLoading]);

    return (
        <React.Fragment>
            <ScrollView contentContainerStyle={styles.container} refreshControl={
                <RefreshControl refreshing={isLoading} onRefresh={() => {
                    setLoading(true);
                    setTriggerLoading(true);
                }} />
            }>
                <Inline>
                    <Image style={styles.product_image} source={{uri: `${config.baseUrl}/storage/product_images/${product.images[0]?.filename}`}} />
                    <View style={{flexGrow: 1, gap: 5}}>
                        <Text>{product.name}</Text>
                        <Inline gap={5}>
                            <Ionicons name="storefront-outline" size={13} color={config.colors.slate[400]} />
                            <Text color={config.colors.slate[400]} size={11}>{product.branch.name}</Text>
                        </Inline>
                    </View>
                    <View style={{gap: 5}}>
                        <Text size={11}>Stok Aktual :</Text>
                        <Text weight="600SemiBold" color={config.colors.slate[700]}>{product.quantity}</Text>
                    </View>
                </Inline>
                <View style={{height: 10}} />
                <Inline style={styles.card}>
                    <View style={styles.card_section}>
                        <Inline gap={4}>
                            <Ionicons name="arrow-down-outline" size={13} />
                            <Text size={10}>Masuk</Text>
                        </Inline>
                        <Text size={15} weight="600SemiBold" color={config.colors.green[500]}>{product.movements.inbound}</Text>
                    </View>
                    <View style={styles.card_section}>
                        <Inline gap={4}>
                            <Ionicons name="arrow-up-outline" size={13} />
                            <Text size={10}>Keluar</Text>
                        </Inline>
                        <Text size={15} weight="600SemiBold" color={config.colors.red[500]}>{product.movements.outbound}</Text>
                    </View>
                    <View style={styles.card_section}>
                        <Inline gap={4}>
                            <Ionicons name="sync-outline" size={13} />
                            <Text size={10}>Opname</Text>
                        </Inline>
                        <Text size={15} weight="600SemiBold">{product.movements.opname}</Text>
                    </View>
                </Inline>
                <View style={{height: 20}} />
                <View style={{padding: 0}}>
                    {
                        candleData !== null &&
                        <GestureHandlerRootView>
                            <View style={{overflow: 'hidden'}}>
                                <CandlestickChart.Provider data={candleData}>
                                    <CandlestickChart height={350}>
                                        <CandlestickChart.Candles />
                                        <CandlestickChart.Crosshair />
                                    </CandlestickChart>
                                </CandlestickChart.Provider>
                            </View>
                        </GestureHandlerRootView>
                    }
                </View>

                <View style={{height: 20}} />

                <Table>
                    <Row>
                        <Cell></Cell>
                        <Cell>Stok Lama</Cell>
                        <Cell><Ionicons name="sync-outline" /></Cell>
                        <Cell>Stok Baru</Cell>
                        <Cell>Tanggal</Cell>
                    </Row>
                    { movements.map((movement, m) => {
                        let stokLama = movement.quantity;
                        let stokBaru = 0;
                        if (movement.type === "inbound") {
                            stokBaru = stokLama + movement.quantity;
                        } else if (movement.type === "outbound") {
                            stokBaru = stokLama - movement.movement_amount;
                        }
                        return (
                            <Row key={m}>
                                <Cell>
                                    {movement.type === "inbound" && <Text color={config.colors.green[500]} weight="500Medium">Masuk</Text>}
                                    {movement.type === "outbound" && <Text color={config.colors.red[500]} weight="500Medium">Keluar</Text>}
                                    {movement.type === "opname" && <Text color={config.colors.slate[500]} weight="500Medium">Opname</Text>}
                                </Cell>
                                <Cell>{stokLama}</Cell>
                                <Cell>{movement?.movement_amount}</Cell>
                                <Cell>{stokBaru}</Cell>
                                <Cell>
                                    <View>
                                        <Text>{dayjs(movement.created_at).format('DD MMM YYYY')}</Text>
                                        <Text size={11}>{dayjs(movement.created_at).format('HH:mm:ss')}</Text>
                                    </View>
                                </Cell>
                            </Row>
                        )
                    })}
                </Table>
            </ScrollView>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        flexGrow: 1,
        backgroundColor: '#fff'
    },
    item: {
        gap: 14,
    },
    product_image: {
        width: 56,
        height: 56,
        backgroundColor: '#eee',
        borderRadius: 8,
    },
    card: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
    },
    card_section: {
        flexGrow: 1,
        gap: 5,
        padding: 10,
    },
})

export default DetailMovement;