import { uploadUserImage } from '../services/api';

export function initializeImageUpload() {
    const fileInput = document.getElementById('photo') as HTMLInputElement;
    const fileInfo = document.getElementById('file-info') as HTMLDivElement;
    const previewWrap = document.getElementById('preview-wrap') as HTMLDivElement;
    const previewImg = document.getElementById('preview') as HTMLImageElement;
    
    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

    fileInput.addEventListener('change', async (event) => {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        
        if (!file) return;

        // Validar tipo de arquivo
        if (!file.type.startsWith('image/')) {
            alert('Selecione um arquivo de imagem.');
            target.value = '';
            return;
        }

        // Validar tamanho
        if (file.size > MAX_SIZE) {
            alert('Imagem maior que 5 MB.');
            target.value = '';
            return;
        }

        try {
            // Preparar FormData
            const formData = new FormData();
            formData.append('image', file);

            // Fazer upload
            const result = await uploadUserImage(formData);

            if ('error' in result) {
                alert(`Erro no upload: ${result.error}`);
                return;
            }

            // Mostrar informações do arquivo
            fileInfo.textContent = `${file.name} — ${(file.size / 1024).toFixed(0)} KB - Upload realizado com sucesso!`;
            fileInfo.classList.remove('d-none');
            fileInfo.classList.add('text-success');

            // Mostrar preview
            const url = URL.createObjectURL(file);
            previewImg.src = url;
            previewWrap.classList.remove('d-none');

            // Limpar URL quando a imagem carregar
            previewImg.onload = () => URL.revokeObjectURL(url);

        } catch (error) {
            alert('Erro inesperado no upload.');
            console.error(error);
        }
    });
}