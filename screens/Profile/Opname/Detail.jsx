import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Cell, Row, Text, Table, Inline } from "ripal-ui";
import Currency from "../../../lib/Currency";
import config from "../../../ripal-ui.config";
import axios from "axios";
import AsyncStorage from "../../../lib/AsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import EditNotes from "./EditNotes";
import AddProduct from "./AddProduct";
import RemoveProduct from "./RemoveProduct";

const OpnameDetail = ({navigation, route}) => {
    const { opnameParam } = route.params;
    const [opname, setOpname] = useState(opnameParam);
    const [token, setToken] = useState(null);
    const [isLoading, setLoading] = useState(true);
    const [triggerLoading, setTriggerLoading] = useState(true);
    const [item, setItem] = useState(null);

    const [isEditingNotes, setEditingNotes] = useState(false);
    const [isAddingProduct, setAddingProduct] = useState(false);
    const [isRemovingProduct, setRemovingProduct] = useState(false);
    const [isPublishing, setPublishing] = useState(false);

    useEffect(() => {
        if (token === null) {
            AsyncStorage.getItem('user_token').then(tok => setToken(tok));
        }
        
    }, [token]);

    useEffect(() => {
        if (isLoading && triggerLoading && token !== null ) {
            setTriggerLoading(false);
            axios.get(`${config.baseUrl}/api/opname/${opname.id}/detail`)
            .then(response => {
                let res = response.data;
                setLoading(false);
                setOpname(res.opname);
            })
        }
    }, [isLoading, triggerLoading, token]);

    const refresh = () => {
        setLoading(true);
        setTriggerLoading(true);
    }
    const publish = () => {
        axios.post(`${config.baseUrl}/api/opname/${opname.id}/publish`)
        .then(response => {
            refresh();
        })
    }

    return (
        <React.Fragment>
            <ScrollView contentContainerStyle={styles.container}>
                <Table>
                    <Row>
                        <Cell>Produk</Cell>
                        <Cell>Qty</Cell>
                        <Cell>Total</Cell>
                        <Cell></Cell>
                    </Row>
                    { opname?.items?.map((item, i) => (
                        <Row key={i}>
                            <Cell>
                                <View>
                                    <Text color={config.colors.slate[700]}>{item.product.name}</Text>
                                    <Text size={10}>{Currency(item.price).encode()}</Text>
                                </View>
                            </Cell>
                            <Cell>{item.quantity}</Cell>
                            <Cell>{Currency(item.total_price).encode()}</Cell>
                            <Cell>
                                {
                                    opname.status === "DRAFT" &&
                                    <Pressable onPress={() => {
                                        setItem(item);
                                        setRemovingProduct(true);
                                    }}>
                                        <Ionicons name="trash-outline" color={config.colors.red[500]} size={20} />
                                    </Pressable>
                                }
                            </Cell>
                        </Row>
                    ))}
                    <Row>
                        <Cell>
                            <Text weight="600SemiBold">Subtotal</Text>
                        </Cell>
                        <Cell>
                            <Text weight="600SemiBold">{opname?.total_quantity}</Text>
                        </Cell>
                        <Cell>
                            <Text weight="600SemiBold">{Currency(opname?.total_price).encode()}</Text>
                        </Cell>
                    </Row>
                </Table>

                { opname.status === "DRAFT" &&
                    <Inline justifyContent="flex-end">
                        <Inline gap={10} onPress={() => setAddingProduct(true)}>
                            <Ionicons name="add-outline" color={config.colors.primary} size={20} />
                            <Text color={config.colors.primary} weight="600SemiBold">Produk</Text>
                        </Inline>
                    </Inline>
                }

                <View style={styles.box}>
                    <Inline style={styles.box_title}>
                        <Ionicons name="create-outline" color={config.colors.slate[500]} size={18} />
                        <Text weight="500Medium" color={config.colors.slate[500]} style={{flexGrow: 1}}>Catatan</Text>
                        {
                            opname.status === "DRAFT" &&
                            <Pressable onPress={() => setEditingNotes(true)}>
                                <Text size={13} color={config.colors.primary} weight="600SemiBold">Edit</Text>
                            </Pressable>
                        }
                    </Inline>
                    <View style={styles.box_content}>
                        <Text>{opname.notes}</Text>
                    </View>
                </View>
            </ScrollView>

            {
                opname.status === "DRAFT" &&
                <TouchableOpacity style={styles.fab} onPress={publish}>
                    {
                        isPublishing ?
                        <ActivityIndicator color={'#fff'} size={18} />
                        :
                        <Text size={11} weight="600SemiBold" color="#fff">Terbitkan</Text>
                    }
                </TouchableOpacity>
            }
            {
                isEditingNotes &&
                <EditNotes opname={opname} isEditing={isEditingNotes} setEditing={setEditingNotes} refresh={refresh} />
            }
            {
                isAddingProduct &&
                <AddProduct opname={opname} isEditing={isAddingProduct} setEditing={setAddingProduct} refresh={refresh} />
            }
            {
                isRemovingProduct &&
                <RemoveProduct opname={opname} isEditing={isRemovingProduct} setEditing={setRemovingProduct} refresh={refresh} item={item} />
            }
        </React.Fragment>
    )
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#fff',
        padding: 20,
        gap: 40,
    },
    fab: {
        padding: 8,
        paddingHorizontal: 15,
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: config.colors.green[500],
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center'
    },
    box: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
    },
    box_title: {
        padding: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    box_content: {
        padding: 20,
        gap: 10,
    },
})

export default OpnameDetail