'use client'

import {Template, ImageCard, Button, InputText, useNotification, AuthenticatedPage} from '@/components'
import {useState} from 'react'
import {useImageService} from '@/resources'
import { Image } from '@/resources/image/image.resource';
import Link from 'next/link';

export default function GaleriaPage(){
   
    const userService = useImageService()
    const notification = useNotification();
    const [images, setImages] = useState<Image[]>([])
    const [query, setQuery] = useState<string>('')
    const [extension, setExtension] = useState<string>('')
    const [loading, setLoading] = useState<boolean>(false)
    const [imageToDelete, setImageToDelete] = useState<Image | null>(null)

    async function searchImages(){
        setLoading(true);
        try {
            const result = await userService.buscar(query, extension);
            setImages(result);
            if(!result.length) notification.notify('No result found!', 'warning');
        } catch {
            notification.notify('Could not search images.', 'error');
        } finally {
            setLoading(false);
        }
    }

    async function deleteImage(id: string) {
        setLoading(true);
        try {
            await userService.excluir(id);
            setImages(current => current.filter(image => image.id !== id));
            setImageToDelete(null);
            notification.notify('Image deleted.', 'success');
        } catch {
            notification.notify('Could not delete image.', 'error');
        } finally {
            setLoading(false);
        }
    }

    async function editImage(image: Image) {
        if (!image.id) return;
        const name = window.prompt('Image name:', image.name ?? '');
        if (name === null) return;
        const tags = window.prompt('Tags (comma separated):', image.tags ?? '');
        if (tags === null) return;
        setLoading(true);
        try {
            await userService.atualizar(image.id, name, tags);
            setImages(current => current.map(item => item.id === image.id ? {...item, name, tags} : item));
            notification.notify('Image updated successfully.', 'success');
        } catch {
            notification.notify('Could not update image.', 'error');
        } finally {
            setLoading(false);
        }
    }

    function renderImageCard(image: Image){
        return(
            <ImageCard key={image.url} 
                       nome={image.name}
                       src={image.url}
                       tamanho={image.size} 
                       extension={image.extension}
                       dataUpload={image.uploadDate}
                       onExcluir={() => image.id && setImageToDelete(image)}
                       onEditar={() => editImage(image)} />
        )
    }

    function renderImageCards(){
        return images.map(renderImageCard);
    }

    return (
        <AuthenticatedPage>
            <Template loading={loading}>
                <section className='flex flex-col items-center justify-center my-5'>
                    <div className='flex flex-wrap items-center gap-4'>
                        <InputText placeholder='Type Nome or Tags' onChange={event => setQuery(event.target.value)}/>
                        <select onChange={event => setExtension(event.target.value)} className='border px-4 py-2 rounded-lg text-gray-900'>
                            <option value="">All formats</option>
                            <option value="PNG">PNG</option>
                            <option value="JPEG">JPEG</option>
                            <option value="GIF">GIF</option>
                        </select>
                        
                        <Button style='bg-blue-500 hover:bg-blue-300' label='Search' onClick={searchImages}></Button>
                        <Link href="/formulario">
                            <Button style='bg-yellow-500 hover:bg-yellow-300' label='Add new'></Button>
                        </Link>
                    </div>
                </section>

                <section className='grid grid-cols-4 gap-8'>
                    {
                        renderImageCards()
                    }
                </section>
                {imageToDelete && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="presentation" onMouseDown={event => event.target === event.currentTarget && setImageToDelete(null)}>
                    <section role="dialog" aria-modal="true" aria-labelledby="delete-image-title" className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="relative h-56 bg-slate-100">
                            <img src={imageToDelete.url} alt={imageToDelete.name ?? 'Image preview'} className="h-full w-full object-contain" />
                            <button type="button" onClick={() => setImageToDelete(null)} aria-label="Close dialog" className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-xl text-white transition hover:bg-black/70">×</button>
                        </div>
                        <div className="p-6">
                            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Delete image</p>
                            <h2 id="delete-image-title" className="mt-1 truncate text-2xl font-bold text-slate-900">{imageToDelete.name}</h2>
                            <p className="mt-2 text-sm text-slate-500">Review this image before deleting it.</p>
                            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
                                <div><dt className="text-slate-500">Format</dt><dd className="mt-1 font-medium text-slate-800">{imageToDelete.extension ?? 'Unknown'}</dd></div>
                                <div><dt className="text-slate-500">File size</dt><dd className="mt-1 font-medium text-slate-800">{formatImageSize(imageToDelete.size)}</dd></div>
                                <div><dt className="text-slate-500">Uploaded</dt><dd className="mt-1 font-medium text-slate-800">{imageToDelete.uploadDate ?? 'Unknown'}</dd></div>
                                <div><dt className="text-slate-500">Uploader ID</dt><dd className="mt-1 truncate font-medium text-slate-800">{imageToDelete.uploaderId ?? 'Unknown'}</dd></div>
                            </dl>
                            <div className="mt-6 flex justify-end gap-3">
                                <button type="button" onClick={() => setImageToDelete(null)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancel</button>
                                <button type="button" onClick={() => imageToDelete.id && deleteImage(imageToDelete.id)} disabled={loading} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60">Delete image</button>
                            </div>
                        </div>
                    </section>
                </div>}
            </Template>
        </AuthenticatedPage>
    )
}

function formatImageSize(size: number = 0) {
    if (!size) return '0 bytes';
    const units = ['Bytes', 'KB', 'MB', 'GB'];
    const unit = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
    return `${(size / Math.pow(1024, unit)).toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}
