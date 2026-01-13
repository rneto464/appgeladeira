import { CameraCapturedPicture, CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { clearTempImage, getTempImage } from '../../src/services/tempImageStore';

// TODO: Mover API_KEY para variáveis de ambiente (ex: process.env.EXPO_PUBLIC_GOOGLE_VISION_API_KEY)
// Por segurança, não commitar chaves de API no código
const API_KEY = 'AIzaSyDRdI9SpJP-bvHuQgrYkf_JzZckLiE-7OY';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [capturedImage, setCapturedImage] = useState<CameraCapturedPicture | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Verifica se há imagem temporária (vinda da galeria)
    const temp = getTempImage();
    if (temp) {
      setCapturedImage({
        uri: temp.uri,
        width: 0,
        height: 0,
        base64: temp.base64 ?? undefined,
        format: 'jpg'
      });
      clearTempImage();
    }
  }, []);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleTakePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: true,
      });
      setCapturedImage(photo);
    }
  };

  const handleAnalyzePicture = async () => {
    if (!capturedImage?.base64) {
      alert("Não foi possível obter os dados da imagem.");
      return;
    }

    setIsLoading(true);

    try {
      const body = {
        requests: [
          {
            image: { content: capturedImage.base64 },
            features: [{ type: 'LABEL_DETECTION', maxResults: 15 }],
          },
        ],
      };

      const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const json = await response.json();

      if (json.responses && json.responses[0].labelAnnotations) {
            const ingredients = json.responses[0].labelAnnotations.map(
                (label: any) => label.description.toLowerCase() 
            );
            console.log('Ingredientes Identificados:', ingredients);
            
            router.push({
                pathname: '/',
                params: { foundIngredients: JSON.stringify(ingredients) }
            });
      } else {
        if (json.error?.message.includes('billing')) {
            alert('Erro: O faturamento precisa ser ativado na sua conta do Google Cloud para usar a IA.');
        } else {
            alert('Não foi possível identificar itens na imagem.');
        }
        console.log('Resposta inesperada:', json.error);
      }
    } catch (error) {
      console.error(error);
      alert('Ocorreu um erro ao conectar com o serviço de análise.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Precisamos da sua permissão para usar a câmera</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Conceder Permissão</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (capturedImage) {
    return (
      <ImageBackground source={{ uri: capturedImage.uri }} style={styles.preview}>
        <View style={styles.previewControls}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <>
              <TouchableOpacity style={styles.previewButton} onPress={() => setCapturedImage(null)}>
                <Text style={styles.previewButtonText}>Tirar Outra</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.previewButton, styles.analyzeButton]} onPress={handleAnalyzePicture}>
                <Text style={styles.previewButtonText}>Analisar Foto</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ImageBackground>
    );
  }

  return (
    <View style={styles.fullScreen}>
      <CameraView style={styles.camera} facing='back' ref={cameraRef} />

      <View style={styles.controlsOverlay}>
        <TouchableOpacity style={styles.captureButton} onPress={handleTakePicture} />
        <TouchableOpacity style={styles.closeButton} onPress={() => router.push('/')}>
          <Text style={styles.closeButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 50,
    paddingTop: 50,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    borderWidth: 5,
    borderColor: 'rgba(0,0,0,0.2)',
    alignSelf: 'center',
    position: 'absolute', 
    bottom: 40, 
  },
  closeButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignSelf: 'flex-start', 
    marginLeft: 20,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#222'
  },
  permissionText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    color: '#fff'
  },
  permissionButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  preview: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  previewControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    padding: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  previewButton: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  analyzeButton: {
    backgroundColor: '#4CAF50',
  },
  previewButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});