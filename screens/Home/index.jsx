import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, Dimensions, RefreshControl, FlatList } from "react-native";
import { Button, Circle, Inline, Input, Skeleton, Text } from "ripal-ui";
import Currency from "../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../lib/AsyncStorage";
import axios from "axios";
import config from "../../ripal-ui.config";
import { LineChart } from "react-native-chart-kit";
import Initial from "../../lib/Initial";
import { Dropdown } from "react-native-element-dropdown";

const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
    propsForDots: {
        r: '4',
        strokeWidth: '0.5',
        stroke: '#888',
    },
    paddingLeft: 0,
};

const convertDatasetColors = (datasets) =>
  datasets.map((dataset) => ({
    ...dataset,
    color: (opacity = 1) =>
      dataset.color?.replace('OPACITY', opacity),
  }));

const Home = ({navigation, route}) => {
    const dateRangeOptions = [
        {key: "today",label: "Hari Ini"},
        {key: "last_7_days",label: "Minggu Ini"},
        {key: "this_month",label: "Bulan Ini"},
        {key: "last_3_months",label: "3 Bulan Terakhir"},
        {key: "last_6_months",label: "6 Bulan Terakhir"},
        {key: "this_year",label: "Tahun Ini"},
        {key: "last_2_years",label: "2 Tahun Terakhir"},
    ]
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [branch, setBranch] = useState(null);
    const [dateRange, setDateRange] = useState(null);

    const [omset, setOmset] = useState(0);
    const [transaksi, setTransaksi] = useState(0);
    const [lowStocks, setLowStocks] = useState([]);
    const [omsetChart, setOmsetChart] = useState(null);
    const [volumeChart, setVolumeChart] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [sales, setSales] = useState([]);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
    }, [token]);
    useEffect(() => {
        if (user === null) {
            AsyncStorage.getItem('user_data').then(tok => {
                setUser(JSON.parse(tok));
            });
        }
    }, [user]);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/dashboard/${branch?.id ?? ''}?date_range=${dateRange?.key ?? ''}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                let theSales = res.sales;

                theSales = theSales.map(sale => ({...sale, color: getRandomBaseColor()}));

                setLoading(false);
                setOmset(res.omset);
                setTransaksi(res.volume);
                setLowStocks(res.lowStocks);
                setSales(theSales);
                setReviews(res.reviews);

                setOmsetChart({
                    labels: res.omsetChart.labels,
                    legend: res.omsetChart.legend,
                    datasets: convertDatasetColors(res.omsetChart.datasets),
                });

                setVolumeChart({
                    labels: res.volumeChart.labels,
                    legend: res.volumeChart.legend,
                    datasets: convertDatasetColors(res.volumeChart.datasets),
                });

            })
        }
    }, [token, isLoading, triggerLoading]);


    const getRandomBaseColor = () => {
        const baseColors = ["red", "orange", "yellow", "green", "blue", "purple", "lime"];

        const randomName = baseColors[Math.floor(Math.random() * baseColors.length)];
        return config.colors[randomName][500];
    };

    return (
        <React.Fragment>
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
                <Inline style={{paddingHorizontal: 20}}>
                    <View style={{gap: 4, flexGrow: 1, gap: 10}}>
                        <Text size={16} weight="500Medium" color="#444">Performa untuk Cabangmu</Text>
                        {
                            branch === null ?
                            <Inline gap={10}>
                                { user?.accesses.map((acc, a) => (
                                    <Pressable key={a} style={styles.branch_chip} onPress={() => {
                                        setBranch(acc.branch);
                                        setLoading(true);
                                        setTriggerLoading(true);
                                    }}>
                                        <Text size={11}>{acc.branch.name}</Text>
                                    </Pressable>
                                ))}
                            </Inline>
                            :
                            <Inline gap={10}>
                                <Inline gap={5} style={{...styles.branch_chip, borderColor: config.colors.primary}} onPress={() => {
                                    setBranch(null);
                                    setLoading(true);
                                    setTriggerLoading(true);
                                }}>
                                    <Text size={11} color={config.colors.primary}>{branch.name}</Text>
                                    <Ionicons name="close-outline" color={config.colors.primary} />
                                </Inline>
                            </Inline>
                        }
                    </View>
                </Inline>

                <Inline style={{paddingHorizontal: 20}} justifyContent="flex-end">
                    <View style={{zIndex: 999}}>
                        <Dropdown 
                            style={styles.dropdown}
                            data={dateRangeOptions}
                            labelField={'label'}
                            valueField={'key'}
                            value={dateRange}
                            placeholder="Hari Ini"
                            onChange={item => {
                                setDateRange(item);
                                setLoading(true);
                                setTriggerLoading(true);
                            }}
                        />
                    </View>
                </Inline>

                <View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 20}}>
                        <View />
                        {
                            isLoading ?
                            <>
                                <Skeleton width={55 / 100 * Dimensions.get('screen').width} height={100} />
                                <Skeleton width={55 / 100 * Dimensions.get('screen').width} height={100} />
                                <Skeleton width={55 / 100 * Dimensions.get('screen').width} height={100} />
                            </>
                            :
                            <>
                            <Pressable style={{
                                ...styles.jumbo_card,
                                backgroundColor: config.colors.green[100],
                            }}>
                                <Text size={11} weight="400Regular" color={config.colors.green[500]}>Omset</Text>
                                <Text size={20} weight="600SemiBold" color={config.colors.green[600]}>{Currency(omset).encode()}</Text>
                            </Pressable>
                            <Pressable style={{
                                ...styles.jumbo_card,
                                backgroundColor: config.colors.blue[100],
                            }}>
                                <Text size={11} weight="400Regular" color={config.colors.blue[500]}>Transaksi</Text>
                                <Text size={20} weight="600SemiBold" color={config.colors.blue[600]}>{transaksi}</Text>
                            </Pressable>
                            <Pressable style={{
                                ...styles.jumbo_card,
                                backgroundColor: config.colors.red[100],
                            }}>
                                <Text size={11} weight="400Regular" color={config.colors.red[500]}>Hampir Habis</Text>
                                <Text size={20} weight="600SemiBold" color={config.colors.red[600]}>{lowStocks.length}</Text>
                            </Pressable>
                            </>
                        }
                        <View />
                    </ScrollView>
                </View>

                <View style={{padding: 20, gap: 20}}>
                    <View style={styles.card}>
                        <Inline style={styles.card_title}>
                            <Ionicons name='cash-outline' size={18} color={config.colors.slate[500]} />
                            <Text>Omset</Text>
                        </Inline>
                        <View style={styles.card_content}>
                            {
                                omsetChart !== null &&
                                <ScrollView horizontal>
                                    <LineChart
                                        data={omsetChart}
                                        width={Math.max(Dimensions.get('screen').width, omsetChart?.labels.length * 60)}
                                        height={220}
                                        chartConfig={chartConfig}
                                        withInnerLines={false}
                                        withDots={true}
                                        withShadow={false}
                                        style={styles.chart}
                                    />
                                </ScrollView>
                            }
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Inline style={styles.card_title}>
                            <Ionicons name='bar-chart-outline' size={18} color={config.colors.slate[500]} />
                            <Text>Volume Transaksi</Text>
                        </Inline>
                        <View style={styles.card_content}>
                            {
                                volumeChart !== null &&
                                <ScrollView horizontal>
                                    <LineChart
                                        data={volumeChart}
                                        width={Math.max(Dimensions.get('screen').width, volumeChart?.labels.length * 60)}
                                        height={220}
                                        chartConfig={chartConfig}
                                        withInnerLines={false}
                                        withDots={true}
                                        withShadow={false}
                                        style={styles.chart}
                                    />
                                </ScrollView>
                            }
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Inline style={styles.card_title}>
                            <Ionicons name='cube-outline' size={18} color={config.colors.slate[500]} />
                            <Text>Stok Menipis</Text>
                        </Inline>
                        <View style={{...styles.card_content, gap: 10}}>
                            <FlatList
                                data={lowStocks}
                                keyExtractor={(item, index) => `low-${index}`}
                                renderItem={({ item, index }) => (
                                    <Inline>
                                        <Text style={{flexGrow: 1}}>{index + 1}. {item.name}</Text>
                                        <Text size={11}>Stok : {item.quantity}</Text>
                                    </Inline>
                                )}
                                scrollEnabled={false}
                            />
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Inline style={styles.card_title}>
                            <Ionicons name='bag-outline' size={18} color={config.colors.slate[500]} />
                            <Text>Penjualan Terbaru</Text>
                        </Inline>
                        <View style={{...styles.card_content, gap: 10}}>
                            <FlatList
                                data={sales}
                                keyExtractor={(item, index) => `sale-${index}`}
                                renderItem={({ item, index }) => (
                                    <Inline gap={10} style={{marginTop: 10}}>
                                        <Circle size={36} color={item.color}>
                                            <Text color="#fff" size={12} weight="600SemiBold">{item.customer === null ? "-" : Initial(item.customer.name)}</Text>
                                        </Circle>
                                        <Text color={config.colors.slate[700]} style={{flexGrow: 1}}>{index + 1}. {item.customer?.name ?? "-"}</Text>
                                        <Text size={11}>{Currency(item.total_price).encode()}</Text>
                                    </Inline>
                                )}
                                scrollEnabled={false}
                            />

                        </View>
                    </View>
                </View>

                <View style={{height: 50}} />
                
            </KeyboardAwareScrollView>

            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                {/* <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable> */}
                <Text style={{flexGrow: 1}} weight="600SemiBold">Dashboard</Text>
                <Inline gap={10}>
                    {
                        branch === null ?
                        <Inline gap={10}>
                            { user?.accesses.map((acc, a) => (
                                <Pressable key={a} style={styles.branch_chip} onPress={() => {
                                    setBranch(acc.branch);
                                    setLoading(true);
                                    setTriggerLoading(true);
                                }}>
                                    <Text size={11}>{acc.branch.name}</Text>
                                </Pressable>
                            ))}
                        </Inline>
                        :
                        <Inline gap={10}>
                            <Inline gap={5} style={{...styles.branch_chip, borderColor: config.colors.primary}} onPress={() => {
                                setBranch(null);
                                setLoading(true);
                                setTriggerLoading(true);
                            }}>
                                <Text size={11} color={config.colors.primary}>{branch.name}</Text>
                                <Ionicons name="close-outline" color={config.colors.primary} />
                            </Inline>
                        </Inline>
                    }
                </Inline>
            </Inline>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        // padding: 20,
        paddingTop: 65,
        flexGrow: 1,
        backgroundColor: '#fff',
        gap: 20,
    },
    header:{ 
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 65,
        position: 'absolute',
        left: 0,right: 0,
        shadowColor: '#ddd',
        shadowOpacity: 0.7,
        shadowRadius: 10,
    },
    branch_chip: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 5,
        paddingHorizontal: 8,
    },
    jumbo_card: {
        borderRadius: 12,
        padding: 20,
        minWidth: 55 / 100 * Dimensions.get('screen').width,
        gap: 4,
    },
    card: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: config.colors.slate[200],
        borderRadius: 12,
    },
    card_title: {
        padding: 15,
        paddingHorizontal: 20,
        borderBottomColor: config.colors.slate[200],
        borderBottomWidth: 1,
    },
    card_content: {
        padding: 20,
    },
    chart: {
        borderRadius: 12,
        marginLeft: -10,
    },
    fab: {
        position: 'absolute',
        bottom: 20,right: 20,
        backgroundColor: config.colors.primary,
        padding: 12,
        paddingHorizontal: 20,
        borderRadius: 999,
    },
    dropdown: {
        width: Dimensions.get('screen').width - 40,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
        padding: 12,
    }
})

export default Home;