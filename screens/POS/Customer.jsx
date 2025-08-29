import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, Circle, Inline, Input, Text } from "ripal-ui";
import config from "../../ripal-ui.config";
import { useDebouncedCallback } from "use-debounce";
import axios from "axios";
import CustomerCreate from "./CustomerCreate";
import sanitizeWhatsapp from "../../lib/sanitizeWhatsapp";

const Customer = ({customer, setCustomer, setSelectingCustomer, user, token}) => {
    const [q, setQ] = useState('');
    const [customers, setCustomers] = useState([]);
    const [isCreating, setCreating] = useState(false);
    const [isLoading, setLoading] = useState(false);
    const [isSubmitting, setSubmitting] = useState(false);

    const debounce = useDebouncedCallback(async () => {
        setLoading(true);
        const response = await axios.get(`${config.baseUrl}/api/customer/search?q=${q}&branch_id=${user.access.branch.id}`);
        const res = response.data;
        setLoading(false);
        
        setCustomers(res.customers);
        
    }, 800);

    const submit = (name, phone = null) => {
        if (!isSubmitting) {
            setSubmitting(true);
            
            axios.post(`${config.baseUrl}/api/customer/store`, {
                name, phone,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                setCustomer(res.customer);
                setSelectingCustomer(false)
            })
            .catch(e => {
                console.error(e);
                
            })
            .finally(() => {
                setSubmitting(false);
            })
        }
    }


    return (
        <>
            <View style={styles.container}>
                <Inline>
                    <Inline gap={10} style={{paddingVertical: 10,paddingRight: 20}} onPress={() => setSelectingCustomer(false)}>
                        <Ionicons name="arrow-back-outline" size={14} />
                        <Text size={11}>Kembali</Text>
                    </Inline>
                </Inline>
                <Input
                    label={'Cari Pelanggan'}
                    value={q} onChangeText={e => {
                        setQ(e);
                        debounce();
                    }}
                    right={
                        <Ionicons name="search-outline" size={20} color={config.colors.slate[500]} />
                    }
                />

                <View style={{height: 10}} />
                <Inline justifyContent="flex-end">
                    <Inline onPress={() => setCreating(true)} gap={10}>
                        <Ionicons name="add-outline" size={18} color={config.colors.primary} />
                        <Text size={11} color={config.colors.primary}>Pelanggan Baru</Text>
                    </Inline>
                </Inline>
                
                <View style={{height: 20}} />

                <ScrollView contentContainerStyle={{gap: 20}}>
                    {
                        (customers.length === 0 && !isLoading && q !== "") &&
                        <View style={{alignItems: 'center',gap: 10}}>
                            <Text>Tidak menemukan Pelanggan?</Text>
                            <Button onPress={() => submit(q)}>
                                <Text color="#fff" weight="600SemiBold">Tambahkan "{q}"</Text>
                            </Button>
                        </View>
                    }
                    { customers.map((cust, c) => (
                        <Inline key={c}>
                            <View style={{flexGrow: 1, gap: 5}}>
                                <Text>{cust.name}</Text>
                                <Inline gap={10}>
                                    {
                                        cust.phone !== null &&
                                        <Inline gap={5}>
                                            <Ionicons name="call-outline" color={config.colors.slate[500]} />
                                            <Text size={10}>{sanitizeWhatsapp(cust.phone, '0')}</Text>
                                        </Inline>
                                    }
                                    {
                                        cust.email !== null &&
                                        <Inline gap={5}>
                                            <Ionicons name="mail-outline" color={config.colors.slate[500]} />
                                            <Text size={10}>{cust.email}</Text>
                                        </Inline>
                                    }
                                </Inline>
                            </View>
                            {
                                customer?.id === cust.id ?
                                <Inline gap={10}>
                                    <Circle color={config.colors.green[500]} size={20}>
                                        <Ionicons name="checkmark" color={'#fff'} />
                                    </Circle>
                                    <Text size={11}>Dipilih</Text>
                                </Inline>
                                :
                                <TouchableOpacity style={styles.button} onPress={() => {
                                    setCustomer(cust);
                                    setSelectingCustomer(false);
                                }}>
                                    <Text size={11} color="#fff" weight="600SemiBold">Pilih</Text>
                                </TouchableOpacity>
                            }
                        </Inline>
                    )) }
                </ScrollView>
            </View>

            {
                isCreating &&
                <CustomerCreate 
                    isCreating={isCreating} setCreating={setCreating}
                    token={token} setQ={setQ} debounce={debounce} submit={submit}
                    setSelectingCustomer={setSelectingCustomer} setCustomer={setCustomer}
                />
            }
        </>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,left: 0,right: 0,bottom: 0,
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 10,
        gap: 5,
    },
    button: {
        backgroundColor: config.colors.primary,
        padding: 6,
        paddingHorizontal: 15,
        borderRadius: 8,
    }
})

export default Customer;