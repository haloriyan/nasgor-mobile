import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { act, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, TouchableOpacity, TextInput, View, RefreshControl, ActivityIndicator } from "react-native";
import { Button, Inline, Input, Text, BottomSheet } from "ripal-ui";
import Currency from "../../../lib/Currency";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "../../../lib/AsyncStorage";
import axios from "axios";
import config from "../../../ripal-ui.config";
import dayjs from "dayjs";
import { Dropdown } from "react-native-element-dropdown";

const Opname = ({navigation, route}) => {
    const [scroll, setScroll] = useState(0);
    const [headerTop, setHeaderTop] = useState(-100);
    const [token, setToken] = useState(null);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);

    const [raw, setRaw] = useState(null);
    const [page, setPage] = useState(1);
    const [opnames, setOpnames] = useState([]);
    
    const [isAdding, setAdding] = useState(false);
    const [isAddingProc, setAddingProc] = useState(false);

    const [label, setLabel] = useState("OP" + dayjs().format('YYYYMMDDHHmmss'));
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
        
    }, [token]);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/opname?page=${page}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                let theOpnames = [...opnames];

                setRaw(res.opnames);
                res.opnames.data.map(opn => theOpnames.push(opn));
                setOpnames(theOpnames);
            })
            .finally(() => setLoading(false));
        }
    }, [isLoading, triggerLoading, token]);

    const submit = () => {
        if (!isAddingProc) {
            setAddingProc(true);
            
            axios.post(`${config.baseUrl}/api/opname/store`, {
                type: "opname",
                label, notes,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                let stock = res.stock;
                
                navigation.navigate('OpnameDetail', {
                    opnameParam: stock,
                })
            })
            .catch(err => console.error(err))
            .finally(() => setAddingProc(false))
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
                    setOpnames([]);
                    setLoading(true);
                    setTriggerLoading(true);
                }} />
            }>
                <Inline>
                    <Button circle accent="secondary" style={{paddingHorizontal: 0}} color="#ddd" onPress={() => navigation.goBack()}>
                        <MaterialIcons name="arrow-back" size={20} />
                    </Button>
                    <View style={{gap: 4, flexGrow: 1}}>
                        <Text size={16} weight="500Medium" color="#444">Stok Opname</Text>
                    </View>
                </Inline>

                {
                    opnames.map((opn, o) => (
                        <Pressable key={o} style={styles.card} onPress={() => navigation.navigate('OpnameDetail', {
                            opnameParam: opn,
                        })}>
                            <Inline>
                                <Text color={config.colors.slate[700]} style={{flexGrow: 1}}>{opn.label}</Text>
                                <Text size={11}>{dayjs(opn.created_at).format('DD MMM, HH:mm')}</Text>
                            </Inline>
                            <View />
                            <Inline gap={10}>
                                <Ionicons name="cube-outline" />
                                <Text size={11}>{opn.items.length} Produk</Text>
                            </Inline>
                            <Inline gap={10}>
                                <Ionicons name="person-outline" />
                                <Text size={11}>{opn.user.name}</Text>
                            </Inline>
                        </Pressable>
                    ))
                }
                
            </KeyboardAwareScrollView>

            <TouchableOpacity style={styles.fab} onPress={() => setAdding(true)}>
                <Ionicons name="add-outline" color={'#fff'} size={24} />
            </TouchableOpacity>

            <Inline style={{
                ...styles.header,
                top: headerTop,
            }}>
                <Pressable onPress={() => {
                    navigation.goBack();
                }}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
                <Text style={{flexGrow: 1}} align="center" weight="600SemiBold">Stok Opname</Text>
                <Pressable style={{opacity: 0}}>
                    <MaterialIcons name="arrow-back" size={16} />
                </Pressable>
            </Inline>

            { isAdding &&
                <BottomSheet isVisible={isAdding} onClose={() => setAdding(false)}>
                    <View style={{gap: 10}}>
                        <Text size={20} color={config.colors.slate[700]} weight="700Bold">Opname Stok</Text>
                        <View style={{height: 10}} />
                        <Input label={'No. Pembelian'} value={label} onChangeText={e => setLabel(e)} />
                        
                        <Input label={'Catatan'} value={notes} onChangeText={e => setNotes(e)} multiline />
                        <View style={{height: 20}} />
                        <Button onPress={submit}>Tambahkan</Button>
                    </View>
                </BottomSheet>
            }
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
    card: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
        padding: 20,
        gap: 5,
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
        justifyContent: 'center',
    }
})

export default Opname;