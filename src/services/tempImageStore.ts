export interface TempImage {
  uri: string;
  base64?: string | null;
}

let tempImage: TempImage | null = null;

export const setTempImage = (img: TempImage | null) => {
  tempImage = img;
};

export const getTempImage = () => {
  const img = tempImage;
  // Opcional: limpar após ler para liberar memória, mas depende do fluxo (se usuário voltar pode querer ver de novo?)
  // Por enquanto, vamos manter.
  return img;
};

export const clearTempImage = () => {
  tempImage = null;
};
