import {Image} from './image.resource'
import { useAuth } from '@/resources'

class ImageService {
    baseUrl: string = process.env.NEXT_PUBLIC_API_URL + '/v1/images';
    auth = useAuth();

    async buscar(query: string = "", extension: string= "") : Promise<Image[]> {
        const userSession = this.auth.getUserSession();
        const url = `${this.baseUrl}?query=${query}&extension=${extension}`
        const response = await fetch(url, {
            headers: {
                "Authorization": `Bearer ${userSession?.accessToken}`
            }
        });
        return await response.json();
    }

    async salvar(dados: FormData) : Promise<string> {
        const userSession = this.auth.getUserSession();
        const response = await fetch(this.baseUrl, {
            method: 'POST',
            body: dados,
            headers: {
                "Authorization": `Bearer ${userSession?.accessToken}`
            }
        })
        return response.headers.get('location') ?? ''
    }

    async excluir(id: string): Promise<void> {
        const userSession = this.auth.getUserSession();
        const response = await fetch(`${this.baseUrl}/${id}`, {
            method: 'DELETE',
            headers: { "Authorization": `Bearer ${userSession?.accessToken}` }
        });
        if (!response.ok) throw new Error('Não foi possível excluir a imagem.');
    }

    async excluirVarias(ids: string[]): Promise<void> {
        const userSession = this.auth.getUserSession();
        const response = await fetch(this.baseUrl, {
            method: 'DELETE',
            headers: {
                "Authorization": `Bearer ${userSession?.accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(ids)
        });
        if (!response.ok) throw new Error('Não foi possível excluir as imagens selecionadas.');
    }

    async atualizar(id: string, name: string, tags: string): Promise<void> {
        const userSession = this.auth.getUserSession();
        const response = await fetch(`${this.baseUrl}/${id}`, {
            method: 'PUT',
            headers: {
                "Authorization": `Bearer ${userSession?.accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, tags })
        });
        if (!response.ok) throw new Error('Could not update image.');
    }
}

export const useImageService = () => new ImageService();
