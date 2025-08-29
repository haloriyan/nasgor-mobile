import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { Button, Dialog, Inline, Text } from "ripal-ui";
import { Dropdown } from "react-native-element-dropdown";
import config from "../../../ripal-ui.config";
import axios from "axios";

const EditSupplier = ({suppliers, isEditing, setEditing, purchasing, refresh}) => {
    const [supplier, setSupplier] = useState(null);
    const [canSubmit, setCanSubmit] = useState(true);
    const [isSubmitting, setSubmitting] = useState(false);
    
    const submit = () => {
        if (canSubmit && !isSubmitting) {
            setSubmitting(true);
            axios.post(`${config.baseUrl}/api/purchasing/${purchasing.id}/update`, {
                supplier_id: supplier.id,
            })
            .then(response => {
                refresh();
                setEditing(false);
            })
        }
    }

    return (
        <Dialog visible={isEditing} onDismiss={() => setEditing(false)}>
            <Inline>
                <Text size={16} weight="500Medium" color={config.colors.slate[700]} style={{flexGrow: 1}}>Ganti Supplier</Text>
                <Pressable onPress={() => setEditing(false)}>
                    <Ionicons name="close-outline" size={24} color={config.colors.slate[500]} />
                </Pressable>
            </Inline>

            <Dropdown
                data={suppliers}
                searchField={'name'}
                valueField={'id'}
                labelField={'name'}
                value={
                    suppliers.filter(item => item.id === purchasing.supplier_id)[0]
                }
                style={{
                    borderWidth: 1,
                    borderColor: '#ddd',
                    borderRadius: 12,
                    marginTop: 5,
                    padding: 20,
                }}
                onChange={e => {
                    setSupplier(e);
                }}
                search={true}
            />

            {
                isSubmitting ?
                <ActivityIndicator />
                :
                <Inline justifyContent="flex-end" style={styles.action}>
                    <Button height={42} color={config.colors.slate[200]} onPress={() => setEditing(false)}>
                        <Text>Batal</Text>
                    </Button>
                    <Button height={42} color="green" onPress={submit}>Simpan</Button>
                </Inline>
            }
        </Dialog>
    )
}

const styles = StyleSheet.create({
    action: {
        paddingTop: 20,
    }
});

export default EditSupplier;