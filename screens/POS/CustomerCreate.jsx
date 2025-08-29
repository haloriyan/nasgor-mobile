import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, Dialog, Inline, Input, Text } from "ripal-ui";
import config from "../../ripal-ui.config";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const CustomerCreate = ({isCreating, setCreating, setSelectingCustomer, setCustomer, token, setQ, debounce, submit, isSubmitting}) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [canSubmit, setCanSubmit] = useState(false);

    useEffect(() => {
        if (name !== "" && phone !== "") {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    }, [name, phone]);

    return (
        <>
            <Dialog visible={isCreating} onDismiss={() => setCreating(false)}>
                <Inline>
                    <Text weight="600SemiBold" color={config.colors.slate[700]} style={{flexGrow: 1}}>Tambah Pelanggan</Text>
                    <TouchableOpacity onPress={() => setCreating(false)}>
                        <Ionicons name="close-outline" size={20} color={config.colors.slate[700]} />
                    </TouchableOpacity>
                </Inline>

                <Input label="Nama" value={name} onChangeText={e => setName(e)} />
                <Input label="No. WhatsApp" value={phone} onChangeText={e => setPhone(e)} left={
                    <Text size={11} color={config.colors.slate[700]}>+62</Text>
                } />
                <View />

                {
                    isSubmitting ?
                    <Inline justifyContent="center">
                        <ActivityIndicator />
                    </Inline>
                    :
                    <Button style={{opacity: canSubmit ? 1 : 0.4}} onPress={() => {
                        submit(name, phone)
                    }}>Tambahkan</Button>
                }
            </Dialog>
        </>
    )
}

const styles = StyleSheet.create({
    // 
})

export default CustomerCreate