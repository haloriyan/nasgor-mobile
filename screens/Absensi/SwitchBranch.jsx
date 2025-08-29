import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";
import { Inline, Text } from "ripal-ui";
import config from "../../ripal-ui.config";
import axios from "axios";
import refreshUserData from "../../lib/RefreshUserData";

const SwitchBranch = ({setSwitchingBranch, user, setUser, token}) => {
    const [isSwitching, setSwitching] = useState(false);

    const doSwitch = (id) => {
        if (!isSwitching) {
            setSwitching(true);
            
            axios.post(`${config.baseUrl}/api/user/branch/switch`, {
                branch_id: id,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(response => {
                let res = response.data;
                
                refreshUserData().then(theUser => {
                    setUser(theUser);
                    setSwitchingBranch(false);
                });
            })
            .finally(() => setSwitching(false));
        }
    }

    return (
        <View style={styles.container}>
            <Inline>
                <Text size={20} weight="700Bold" style={{flexGrow: 1}}>Ganti Cabang</Text>
                <Pressable onPress={() => setSwitchingBranch(false)}>
                    <Ionicons name="close-outline" size={24} />
                </Pressable>
            </Inline>

            {
                isSwitching ?
                <ActivityIndicator style={{marginTop: 80}} size={24} />
                :
                <View style={styles.list_area}>
                    {
                        user.branches.map((branch, b) => (
                            <TouchableOpacity style={{
                                ...styles.item,
                                borderColor: user.branch_id === branch.id ? config.colors.primary : '#ddd'
                            }} key={b} onPress={() => doSwitch(branch.id)}>
                                {/* <Text>{JSON.stringify(branch)}</Text> */}
                                <Text size={20} weight="600SemiBold" color={config.colors.slate[700]}>{branch.name}</Text>
                                <Text>{branch.address}</Text>
                            </TouchableOpacity>
                        ))
                    }
                </View>
            }
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,left: 0,right: 0,bottom: 0,
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 80,
    },
    item: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        borderWidth: 0.6,
    },
    list_area: {
        marginTop: 40,
        gap: 20,
    }
})

export default SwitchBranch;