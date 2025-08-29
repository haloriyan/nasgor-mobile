import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl, ActivityIndicator } from "react-native";
import { Button, Inline, Input, Text, Table, Row, Cell, BottomSheet } from "ripal-ui";
import Currency from "../../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../../lib/AsyncStorage";
import axios from "axios";
import config from "../../../ripal-ui.config";
import dayjs from "dayjs";
import { Dropdown } from "react-native-element-dropdown";
import { useIsFocused } from "@react-navigation/native";

const Purchasing = ({navigation, route}) => {
    const { user, token } = route.params;
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [suppliers, setSuppliers] = useState([]);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const isFocused = useIsFocused();

    const [page, setPage] = useState(1);
    const [raw, setRaw] = useState(null);
    const [purchasings, setPurchasings] = useState([]);

    const [isAdding, setAdding] = useState(false);
    const [isAddingProc, setAddingProc] = useState(false);
    const [label, setLabel] = useState("PO" + dayjs().format('YYYYMMDDHHmmss'));
    const [supplier, setSupplier] = useState(null);
    const [notes, setNotes] = useState('');
    const [canSubmit, setCanSubmit] = useState(false);

    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
        
    }, [token]);

    useEffect(() => {
        if (isFocused) {
            setPurchasings([]);
            setLoading(true);
            setTriggerLoading(true);
        }
    }, [isFocused]);

    useEffect(() => {
        const getSuppliers = async () => {
            const response = await axios.get(`${config.baseUrl}/api/suppliers`);
            const res = response.data;
            setSuppliers(res.suppliers);
        }

        getSuppliers();
    }, []);

    useEffect(() => {
        if (isLoading && triggerLoading) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/purchasing?page=${page}`, axiosConfig)
            .then(response => {
                let res = response.data;
                let thePurchasings = [...purchasings];
                res.purchasings.data.map(item => thePurchasings.push(item));

                setLoading(false);
                setRaw(res.purchasings);
                setPurchasings(thePurchasings);
            })
        }
    }, [isLoading, triggerLoading, token, page]);

    useEffect(() => {
        setCanSubmit((supplier !== null && label !== ""));
    }, [supplier, label]);

    const submit = () => {
        if (canSubmit && !isAddingProc) {
            setAddingProc(true);
            axios.post(`${config.baseUrl}/api/purchasing/store`, {
                supplier_id: supplier.id,
                label, notes,
            }, axiosConfig)
            .then(response => {
                let res = response.data;
                
                navigation.navigate('PurchasingDetail', {
                    purchasingParam: res.purchasing,
                    suppliers,
                });

                setAdding(false);
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                setAddingProc(false)
            })
        }
    }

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
                    setPage(1);
                    setPurchasings([]);
                    setLoading(true);
                    setTriggerLoading(true);
                }} />
            }>
                <Inline>
                    <Button circle accent="secondary" style={{paddingHorizontal: 0}} color="#ddd" onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={20} />
                    </Button>
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={16} weight="500Medium" color="#444">Pembelian</Text>
                    </View>
                </Inline>

                {/* <Text>{JSON.stringify(purchasings)}</Text> */}

                <Table>
                    <Row>
                        <Cell>No</Cell>
                        <Cell>Supplier</Cell>
                        <Cell>Nominal</Cell>
                    </Row>
                    { purchasings.map((purch, p) => (
                        <Row key={p}>
                            <Cell>
                                <Pressable onPress={() => {
                                    navigation.navigate('PurchasingDetail', {
                                        purchasingParam: purch,
                                        suppliers,
                                    });
                                }}>
                                    <Text size={12} color={config.colors.primary} weight="600SemiBold">{purch.label}</Text>
                                </Pressable>
                            </Cell>
                            <Cell>
                                <Text size={12}>{purch.supplier.name}</Text>
                            </Cell>
                            <Cell>
                                <Text size={12}>{Currency(purch.total_price).encode()}</Text>
                            </Cell>
                        </Row>
                    ))}
                </Table>
                
            </KeyboardAwareScrollView>

            <TouchableOpacity style={styles.fab} onPress={() => setAdding(true)}>
                <Ionicons name="add-outline" color={'#fff'} size={24} />
            </TouchableOpacity>

            { isAdding &&
                <BottomSheet isVisible={isAdding} onClose={() => setAdding(false)}>
                    <View style={{gap: 10}}>
                        <Text size={20} color={config.colors.slate[700]} weight="700Bold">Tambah Pembelian</Text>
                        <View style={{height: 10}} />
                        <Input label={'No. Pembelian'} value={label} onChangeText={e => setLabel(e)} />
                        <Text size={11}>Supplier</Text>
                        <Dropdown
                            data={suppliers}
                            searchField={'name'}
                            valueField={'id'}
                            labelField={'name'}
                            style={{
                                borderWidth: 1,
                                borderColor: '#ddd',
                                borderRadius: 12,
                                marginTop: 5,
                                padding: 20,
                            }}
                            onChange={e => {
                                setSupplier(e)
                            }}
                        />
                        <Input label={'Catatan'} value={notes} onChangeText={e => setNotes(e)} multiline />
                        <View style={{height: 20}} />
                        {
                            isAddingProc ?
                            <ActivityIndicator />
                            :
                            <Button style={{
                                opacity: canSubmit ? 1 : 0.4,
                            }} onPress={submit}>Tambahkan</Button>
                        }
                    </View>
                </BottomSheet>
            }
            
            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Notifikasi</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingTop: 25,
        flexGrow: 1,
        backgroundColor: '#fff',
        gap: 20,
    },
    header:{ 
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 25,
        position: 'absolute',
        left: 0,right: 0,
        shadowColor: '#ddd',
        shadowOpacity: 0.7,
        shadowRadius: 10,
    },
    fab: {
        width: 50,
        height: 50,
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: config.colors.primary,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center'
    }
})

export default Purchasing;