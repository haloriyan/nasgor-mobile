import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, Circle, Inline, Skeleton, Text, Table, Row, Cell } from "ripal-ui";
import AsyncStorage from "../../lib/AsyncStorage";
import Initial from "../../lib/Initial";
import dayjs from "dayjs";
import config from "../../ripal-ui.config";
import 'dayjs/locale/id';
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import refreshUserData from "../../lib/RefreshUserData";
import SwitchBranch from "./SwitchBranch";
import CheckIn from "./CheckIn";
import axios from "axios";

dayjs.locale('id')

const Absensi = ({navigation, route}) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [now, setNow] = useState(dayjs());
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [histories, setHistories] = useState([]);
    const [raw, setRaw] = useState(null);
    const [page, setPage] = useState(1);
    const [hasCheckIn, setHasCheckIn] = useState(false);
    const [hasCheckOut, setHasCheckOut] = useState(false);
    
    const [canCheck, setCanCheck] = useState(false);
    const [isSwitchingBranch, setSwitchingBranch] = useState(false);
    const [isCheckingIn, setCheckingIn] = useState(false);

    useEffect(() => {
        const init = async () => {
            const token = await AsyncStorage.getItem('user_token');
            const data = await AsyncStorage.getItem('user_data');

            setToken(token);
            setUser(JSON.parse(data));
        }
        init();
    }, []);

    useEffect(() => {
        let int = setInterval(() => {
            setNow(dayjs());
        }, 1000);
        
        return () => clearInterval(int);
    }, []);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/user/check-in/history?page=${page}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                setHistories(res.histories.data);
                setRaw(res.histories);
                const today = dayjs().format('YYYY-MM-DD');

                const checkedInToday = res.histories.data.some(record =>
                    record.in_at && dayjs(record.in_at).format('YYYY-MM-DD') === today
                );

                const checkedOutToday = res.histories.data.some(record =>
                    record.out_at && dayjs(record.out_at).format('YYYY-MM-DD') === today
                );

                setHasCheckIn(checkedInToday);
                setHasCheckOut(checkedOutToday);
                
            })
            .finally(() => setLoading(false));
        }
    }, [isLoading, triggerLoading, token]);

    const formatDivision = (a, b) => {
        const result = a / b;
        return result % 1 === 0 ? result.toString() : result.toFixed(2).replace(/\.?0+$/, '');
    }

    return (
        <React.Fragment>

            <ScrollView contentContainerStyle={styles.container} refreshControl={
                <RefreshControl refreshing={isLoading} onRefresh={() => {
                    setLoading(true);
                    setTriggerLoading(true);
                }} />
            }>
                <Inline style={styles.header}>
                    <Inline style={styles.header_profile} gap={10}>
                        <Circle size={42}>
                            <Text color="#fff" size={16} weight="700Bold">{user !== null && Initial(user?.name)}</Text>
                        </Circle>
                        <Text>{user?.name}</Text>
                    </Inline>
                    {/* <Inline style={{flexGrow: 1,justifyContent: 'flex-end'}} gap={10} onPress={() => setSwitchingBranch(true)}>
                        <Ionicons name="storefront-outline" />
                        
                        {
                            user === null ?
                            <Skeleton width={80} />
                            :
                            <Text>{user.branch?.name}</Text>
                        }
                    </Inline> */}
                </Inline>
                <View style={{alignItems: 'center', marginTop: 20}}>
                    <Text>{now.format('dddd, DD MMMM YYYY')}</Text>
                    <Text size={42} weight="600SemiBold" color={config.colors.slate[700]}>{now.format('HH:mm:ss')}</Text>
                </View>

                <Inline style={styles.card}>
                    <View style={{flexGrow: 1}}>
                        <Text size={11}>Status :</Text>
                        <Text>{hasCheckIn ? 'Sudah' : 'Belum'} Cek-in {hasCheckOut && 'dan Cek-out'}</Text>
                    </View>
                    {
                        !hasCheckOut &&
                        <Button height={42} style={{borderRadius: 999,paddingHorizontal: 20}} onPress={() => setCheckingIn(true)}>
                            <Text color="#fff" weight="600SemiBold">{hasCheckIn ? 'Cek-out' : 'Cek-in'}</Text>
                        </Button>
                    }
                </Inline>
                <View style={styles.card}>
                    <Table>
                        <Row>
                            <Cell>Cabang</Cell>
                            <Cell>
                                <Ionicons name="calendar-outline" />
                            </Cell>
                            <Cell>
                                <Ionicons name="time-outline" />
                            </Cell>
                            <Cell></Cell>
                        </Row>
                        {
                            histories.map((hist, h) => (
                                <Row key={h}>
                                    <Cell>
                                        <Inline gap={8}>
                                            <Circle size={6} color={config.colors[hist.out_at === null ? 'slate' : 'green'][500]} />
                                            <Text>{hist.branch.name}</Text>
                                        </Inline>
                                    </Cell>
                                    <Cell>
                                        <Text>{dayjs(hist.in_at).format('DD MMM')}</Text>
                                    </Cell>
                                    <Cell>
                                        <View>
                                            <Text>
                                                {dayjs(hist.in_at).format('HH:mm')} {hist.out_at !== null && ` - ${dayjs(hist.out_at).format('HH:mm')}`}
                                            </Text>
                                        <Text size={11}>{formatDivision(hist.duration, 60)} jam</Text>
                                        </View>
                                    </Cell>
                                    <Cell>
                                        <Inline gap={5}>
                                            <TouchableOpacity style={{padding: 8,backgroundColor: config.colors.primary,borderRadius: 8}} onPress={() => navigation.navigate('Detail', {
                                                item: hist,
                                            })}>
                                                <Ionicons name="eye-outline" size={16} color={'#fff'} />
                                            </TouchableOpacity>
                                            {
                                                hist.out_at === null &&
                                                <TouchableOpacity style={{padding: 8,backgroundColor: config.colors.green[500],borderRadius: 8}} onPress={() => setCheckingIn(true)}>
                                                    <Text color="#fff" size={11}>Cek-out</Text>
                                                </TouchableOpacity>
                                            }
                                        </Inline>
                                    </Cell>
                                </Row>
                            ))
                        }
                    </Table>
                    {/* <Text>{JSON.stringify(histories)}</Text> */}
                </View>
            </ScrollView>

            {
                isSwitchingBranch &&
                <SwitchBranch setSwitchingBranch={setSwitchingBranch} user={user} setUser={setUser} token={token} />
            }
            {
                isCheckingIn &&
                <CheckIn token={token} user={user} setUser={setUser} setCheckingIn={setCheckingIn} setLoading={setLoading} setTriggerLoading={setTriggerLoading} hasCheckIn={hasCheckIn} />
            }
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    header: {
        // padding: 20,
        paddingTop: 50,
    },
    header_profile: {
        backgroundColor: '#fff',
        padding: 10,
        paddingRight: 30,
        borderRadius: 99,
    },
    container: {
        flexGrow: 1,
        padding: 20,
        gap: 20,
    },
    card: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        shadowColor: '#ddd',
        shadowOpacity: 0.6,
        shadowRadius: 10,
        shadowOffset: {width: 1,height: 1}
    }
});

export default Absensi;