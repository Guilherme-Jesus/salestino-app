import Toast from "react-native-toast-message";

export interface ToastConfig {
  type?: "success" | "error" | "info";
  title: string;
  message?: string;
  duration?: number;
}

/**
 * Mostra um toast de sucesso
 */
export const showSuccessToast = (title: string, message?: string) => {
  Toast.show({
    type: "success",
    text1: title,
    text2: message,
    visibilityTime: 3000,
    position: "top",
  });
};

/**
 * Mostra um toast de erro
 */
export const showErrorToast = (title: string, message?: string) => {
  Toast.show({
    type: "error",
    text1: title,
    text2: message,
    visibilityTime: 4000,
    position: "top",
  });
};

/**
 * Mostra um toast de informação
 */
export const showInfoToast = (title: string, message?: string) => {
  Toast.show({
    type: "info",
    text1: title,
    text2: message,
    visibilityTime: 3000,
    position: "top",
  });
};

/**
 * Trata erros de API e mostra toast apropriado
 */
export const handleApiError = (
  error: any,
  fallbackMessage = "Ocorreu um erro inesperado"
) => {
  const errorMessage =
    error?.response?.data?.message || error?.message || fallbackMessage;

  showErrorToast("Erro", errorMessage);

  // Log para debug
  if (__DEV__) {
    console.error("API Error:", {
      message: errorMessage,
      status: error?.response?.status,
      data: error?.response?.data,
    });
  }
};
