import React, { useEffect, useState } from "react";
import { Button, Dialog, Inline, Input, Text } from "ripal-ui";
import config from "../../../ripal-ui.config";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const EditNotes = ({purchasing, isEditing, setEditing, refresh}) => {
    const [notes, setNotes] = useState(purchasing.notes);
    const [canSubmit, setCanSubmit] = useState(true);
    const [isSubmitting, setSubmitting] = useState(false);

    useEffect(() => {
        setCanSubmit(true);
    }, [notes]);

    const submit = () => {
        if (canSubmit && !isSubmitting) {
            setSubmitting(true);
            axios.post(`${config.baseUrl}/api/purchasing/${purchasing.id}/update-notes`, {
                notes,
            })
            .then(response => {
                refresh();
                setEditing(false);
            })
        }
    }

    return (
        <Dialog visible={isEditing} onDismiss={() => setEditing(false)}>
            <View style={{gap: 20}}>
                <Inline>
                    <Text size={16} weight="500Medium" color={config.colors.slate[700]} style={{flexGrow: 1}}>Ubah Catatan</Text>
                    <Pressable onPress={() => setEditing(false)}>
                        <Ionicons name="close-outline" size={24} color={config.colors.slate[500]} />
                    </Pressable>
                </Inline>

                <Input label={'Catatan'} value={notes} onChangeText={e => setNotes(e)} multiline />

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
            </View>
        </Dialog>
    )
}

const styles = StyleSheet.create({
    action: {
        paddingTop: 20,
    }
})

export default EditNotes