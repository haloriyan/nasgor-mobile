import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Image, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button, Circle, Inline, Text } from "ripal-ui";
import { CameraView, CameraType, useCameraPermissions, Camera } from "expo-camera";
import config from "../../ripal-ui.config";
import * as Location from "expo-location";
import axios from "axios";
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

const CheckIn = ({user, setUser, token, setCheckingIn, hasCheckIn, setLoading, setTriggerLoading}) => {
    const [facing, setFacing] = useState('back');
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef(null);
    const [image, setImage] = useState(null);
    const [coordinate, setCoordinate] = useState(null);
    const [canCheck, setCanCheck] = useState(true);
    const [isSubmitting, setSubmitting] = useState(false);
    const [response, setResponse] = useState(null);

    useEffect(() => {
        async function getCurrentLocation(currentCoordinate) {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setCanCheck(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            if (currentCoordinate === null) {
                
                setCoordinate({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                });
            }
        }

        getCurrentLocation(coordinate);
    }, [coordinate]);

    useEffect(() => {
        if (response !== null) {
            setLoading(true);
            setTriggerLoading(true);
            let to = setTimeout(() => {
                setResponse(null);
                setCheckingIn(false);
            }, 3600);
            return () => clearTimeout(to);
        }
    }, [response]);

    const capture = async () => {
        if (!cameraRef.current) return false;

        const result = await cameraRef.current.takePictureAsync({
            quality: 1,
            skipProcessing: true,
        });

        setImage(result.uri);
    }

    const submit = () => {
        if (!isSubmitting && canCheck) {
            
            setSubmitting(true);
            let formData = new FormData();
            let imageFileName = image.split('/').pop();
            let imageMatch = /\.(\w+)$/.exec(imageFileName);
            let type = imageMatch ? `image/${imageMatch[1]}` : 'image';
            formData.append('image', {
                uri: image,
                name: imageFileName,    
                type        
            });
            formData.append('latitude', coordinate.latitude);
            formData.append('longitude', coordinate.longitude);

            axios.post(`${config.baseUrl}/api/user/check-in`, formData, {
                headers: {
                    Authorization: `Bearer ${token},`,
                    "Content-Type": "multipart/form-data"
                }
            })
            .then(response => {
                let res = response.data;
                setResponse(res);
            })
            .finally(() => setSubmitting(false))
        }
    }

    return (
        <>
            {
                permission?.granted ?
                    image === null ?
                        <CameraView
                            ref={cameraRef}
                            style={styles.camera}
                            facing={facing}
                        />
                    :
                        <View style={styles.camera}>
                            <Image source={{uri: image}} style={{
                                width: Dimensions.get('screen').width,
                                height: Dimensions.get('screen').height - 80
                            }} />
                        </View>
                :
                <View style={styles.camera}>
                    <Text color="#fff">Izinkan aplikasi untuk mengakses kamera</Text>
                    <Button onPress={requestPermission}>Izinkan</Button>
                </View>
            }
            <View style={styles.container}>
                <Inline justifyContent="flex-end">
                    {
                        image === null ?
                        <TouchableOpacity onPress={() => setCheckingIn(false)}>
                            <Ionicons name="close-outline" size={32} color={'#fff'} />
                        </TouchableOpacity>
                        :
                        <TouchableOpacity onPress={() => setImage(null)} style={styles.retake_button}>
                            <Text color="#fff" size={11}>Ulangi</Text>
                        </TouchableOpacity>
                    }
                </Inline>
                <View style={{flexGrow: 1}} />
                <Inline style={{marginBottom: 30}} gap={40}>
                    <TouchableOpacity style={{
                        width: '15%',
                        alignItems: 'flex-end'
                    }} onPress={() => {
                        setFacing(facing === "front" ? "back" : "front");
                    }}>
                        <Ionicons name="repeat-outline" color={'#fff'} size={24} />
                    </TouchableOpacity>
                    <View style={{flexGrow: 1}}>
                        {
                            image === null ?
                                canCheck ?
                                    <TouchableOpacity style={styles.capture_button} onPress={capture}>
                                        <Text size={12} weight="700Bold" color={config.colors.slate[700]}>Ambil Foto</Text>
                                    </TouchableOpacity>
                                :
                                    <Text color="#fff">Akses Lokasi Diperlukan!</Text>
                            :
                            <TouchableOpacity style={styles.capture_button} onPress={submit}>
                                <Text size={12} weight="700Bold" color={config.colors.slate[700]}>{isSubmitting ? 'Memproses...' : hasCheckIn ? 'Cek-out' : 'Cek-in'}</Text>
                            </TouchableOpacity>
                        }
                    </View>
                    <Pressable style={{
                        width: '15%',
                    }}></Pressable>
                </Inline>
            </View>

            {
                response !== null &&
                <View style={{...styles.container, alignItems: 'center', justifyContent: 'center'}}>
                    <BlurView intensity={45} tint="light" style={styles.glassContainer}>
                        <LinearGradient
                            colors={['rgba(255, 255, 255, 0.10)', 'rgba(255, 255, 255, 0.05)']}
                            style={styles.gradientOverlay}
                        >
                            <Circle color="#fff" size={64}>
                                <Ionicons 
                                    size={32}
                                    name={response.success ? "checkmark" : "close-outline"} 
                                    color={config.colors[response.success ? "green" : "red"][500]}
                                />
                            </Circle>
                            <Text color="#fff" size={16} align="center">{response.message}</Text>
                        </LinearGradient>
                    </BlurView>
                </View>
            }
        </>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,left: 0,right: 0,bottom: 0,
        padding: 20,
        paddingTop: 70,
    },
    camera: {
        position: 'absolute',
        top: 0,left: 0,right: 0,bottom: 0,
        backgroundColor: '#000',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
    },
    capture_button: {
        backgroundColor: '#fff',
        padding: 20,
        paddingHorizontal: 20,
        borderRadius: 99,
        alignItems: 'center'
    },
    retake_button: {
        backgroundColor: '#00000080',
        padding: 10,
        paddingHorizontal: 18,
        borderRadius: 99
    },
    glassContainer: {
        width: 300,
        padding: 0,
        height: 200,
        borderRadius: 20,
        overflow: 'hidden',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
    },
    gradientOverlay: {
        padding: 10,
        borderRadius: 20,
        width: '100%',
        height: '100%', // Add this to expand inside BlurView
        justifyContent: 'center',
        alignItems: 'center',
        gap: 20,
    },
});

export default CheckIn;