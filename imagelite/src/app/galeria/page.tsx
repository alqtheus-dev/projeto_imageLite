'use client'

import { Template, ImageCard, Button, InputText, useNotification, AuthenticatedPage } from '@/components'
import { useEffect, useState } from 'react'
import { useImageService } from '@/resources'
import { Image } from '@/resources/image/image.resource'
import Link from 'next/link'

export default function GaleriaPage() {
    const userService = useImageService()
    const notification = useNotification()
    const [images, setImages] = useState<Image[]>([])
    const [query, setQuery] = useState('')
    const [extension, setExtension] = useState('')
    const [loading, setLoading] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)
    const [imageToDelete, setImageToDelete] = useState<Image | null>(null)
    const [imageToEdit, setImageToEdit] = useState<Image | null>(null)
    const [editName, setEditName] = useState('')
    const [editTags, setEditTags] = useState('')

    async function searchImages() {
        setLoading(true)
        try {
            const result = await userService.buscar(query, extension)
            setImages(result)
            setHasSearched(true)
        } catch {
            notification.notify('Não foi possível carregar as imagens. Tente novamente.', 'error')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void searchImages()
        // A primeira renderização carrega a galeria completa.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    async function deleteImage(id: string) {
        setLoading(true)
        try {
            await userService.excluir(id)
            setImages(current => current.filter(image => image.id !== id))
            setImageToDelete(null)
            notification.notify('Imagem excluída da galeria.', 'success')
        } catch {
            notification.notify('Não foi possível excluir a imagem.', 'error')
        } finally {
            setLoading(false)
        }
    }

    function beginEdit(image: Image) {
        setImageToEdit(image)
        setEditName(image.name ?? '')
        setEditTags(image.tags ?? '')
    }

    async function saveImageEdit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!imageToEdit?.id) return
        setLoading(true)
        try {
            await userService.atualizar(imageToEdit.id, editName.trim(), editTags.trim())
            setImages(current => current.map(item => item.id === imageToEdit.id ? { ...item, name: editName.trim(), tags: editTags.trim() } : item))
            setImageToEdit(null)
            notification.notify('Imagem atualizada com sucesso.', 'success')
        } catch {
            notification.notify('Não foi possível atualizar a imagem.', 'error')
        } finally {
            setLoading(false)
        }
    }

    function clearFilters() {
        setQuery('')
        setExtension('')
        setLoading(true)
        userService.buscar('', '').then(result => {
            setImages(result)
            setHasSearched(true)
        }).catch(() => {
            notification.notify('Não foi possível carregar as imagens. Tente novamente.', 'error')
        }).finally(() => setLoading(false))
    }

    const totalSize = images.reduce((sum, image) => sum + (image.size ?? 0), 0)

    return (
        <AuthenticatedPage>
            <Template loading={loading}>
                <main className="gallery-page mx-auto my-7 max-w-7xl pb-10">
                    <section className="gallery-hero relative mb-7 overflow-hidden rounded-[2rem] px-6 py-8 text-white shadow-xl shadow-indigo-950/10 sm:px-10 sm:py-10">
                        <div className="relative z-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                            <div className="max-w-2xl">
                                <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-indigo-100">Galeria</p>
                                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Suas imagens</h1>
                                <p className="mt-2 text-sm leading-6 text-indigo-100 sm:text-base">Tudo o que você guardou, em um só lugar.</p>
                            </div>
                            <Link href="/formulario" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-indigo-800 shadow-lg shadow-indigo-950/10 transition hover:-translate-y-0.5 hover:bg-indigo-50">
                                <span className="text-xl leading-none" aria-hidden="true">＋</span> Adicionar imagem
                            </Link>
                        </div>
                        <div className="pointer-events-none absolute -right-8 -top-20 h-72 w-72 rounded-full border-[40px] border-white/[0.08]" />
                        <div className="pointer-events-none absolute -bottom-28 right-52 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
                        <div className="pointer-events-none absolute right-12 top-8 hidden rotate-12 gap-2 opacity-20 md:flex" aria-hidden="true">
                            <span className="h-20 w-16 rounded-xl border-2 border-white" />
                            <span className="mt-8 h-20 w-16 rounded-xl border-2 border-white" />
                            <span className="mt-2 h-20 w-16 rounded-xl border-2 border-white" />
                        </div>
                    </section>

                    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.03] sm:p-5">
                        <form onSubmit={event => { event.preventDefault(); void searchImages() }} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_auto]">
                            <label className="relative block">
                                <span className="sr-only">Buscar por nome ou tag</span>
                                <svg className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                    <circle cx="10.8" cy="10.8" r="6.8" /><path strokeLinecap="round" d="m16 16 4.2 4.2" />
                                </svg>
                                <InputText style="auth-input w-full pl-11" name="query" value={query} onChange={event => setQuery(event.target.value)} placeholder="Busque pelo nome ou por uma tag" />
                            </label>
                            <label>
                                <span className="sr-only">Filtrar por formato</span>
                                <select value={extension} onChange={event => setExtension(event.target.value)} className="auth-input min-h-[46px] w-full px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10">
                                    <option value="">Todos os formatos</option>
                                    <option value="PNG">PNG</option>
                                    <option value="JPEG">JPEG</option>
                                    <option value="GIF">GIF</option>
                                </select>
                            </label>
                            <Button type="submit" disabled={loading} style="auth-primary min-h-[46px] px-6 disabled:opacity-60" label="Buscar imagens" />
                        </form>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm">
                            <p className="text-slate-500">{hasSearched ? <><strong className="text-slate-800">{images.length}</strong> {images.length === 1 ? 'imagem encontrada' : 'imagens encontradas'}</> : 'Carregando sua coleção…'}</p>
                            {(query || extension) && <button type="button" onClick={clearFilters} className="font-semibold text-indigo-600 transition hover:text-indigo-800">Limpar filtros</button>}
                        </div>
                    </section>

                    {images.length > 0 ? (
                        <section aria-label="Imagens da galeria">
                            <div className="mb-4 flex items-end justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Sua coleção</h2>
                                    <p className="mt-1 text-sm text-slate-500">Abra as ações de uma imagem para baixar, editar ou excluir.</p>
                                </div>
                                <span className="hidden rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 sm:inline-flex">{formatImageSize(totalSize)} no total</span>
                            </div>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {images.map(image => (
                                    <ImageCard key={image.id ?? image.url} nome={image.name} tags={image.tags} src={image.url} tamanho={image.size} extension={image.extension} dataUpload={image.uploadDate} onExcluir={() => image.id && setImageToDelete(image)} onEditar={() => beginEdit(image)} />
                                ))}
                            </div>
                        </section>
                    ) : hasSearched ? (
                        <section className="gallery-empty rounded-3xl border border-dashed border-indigo-200 px-6 py-14 text-center sm:py-20">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-lg shadow-indigo-900/[0.06]">
                                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                                    <rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8.5" cy="8.5" r="1.5" /><path strokeLinecap="round" strokeLinejoin="round" d="m21 15-5-5L5 21" />
                                </svg>
                            </div>
                            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Um espaço para suas ideias</p>
                            <h2 className="mt-2 text-2xl font-bold text-slate-900">{query || extension ? 'Nenhuma imagem encontrada' : 'Sua galeria está pronta para começar'}</h2>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{query || extension ? 'Tente outro nome ou tag, ou limpe os filtros para ver sua coleção.' : 'Adicione sua primeira imagem para começar a montar uma coleção só sua.'}</p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                {(query || extension) && <button type="button" onClick={clearFilters} className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Limpar filtros</button>}
                                <Link href="/formulario" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white shadow-md shadow-indigo-900/15 transition hover:bg-indigo-600">Adicionar uma imagem</Link>
                            </div>
                        </section>
                    ) : null}
                </main>

                {imageToEdit && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="presentation" onMouseDown={event => event.target === event.currentTarget && setImageToEdit(null)}>
                        <section role="dialog" aria-modal="true" aria-labelledby="edit-image-title" className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
                            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:px-8">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Detalhes da imagem</p>
                                    <h2 id="edit-image-title" className="mt-1 text-2xl font-bold text-slate-900">Editar imagem</h2>
                                    <p className="mt-1 text-sm text-slate-500">Atualize o nome e as tags da sua imagem.</p>
                                </div>
                                <button type="button" onClick={() => setImageToEdit(null)} aria-label="Fechar edição" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">×</button>
                            </div>
                            <form onSubmit={saveImageEdit} className="grid gap-6 p-6 sm:p-8 md:grid-cols-[0.9fr_1.1fr]">
                                <div className="overflow-hidden rounded-2xl bg-slate-100">
                                    <img src={imageToEdit.url} alt={imageToEdit.name ?? 'Prévia da imagem'} className="h-56 w-full object-contain md:h-full md:min-h-64" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="edit-image-name" className="mb-2 text-sm font-semibold text-slate-700">Nome da imagem</label>
                                    <InputText id="edit-image-name" name="name" style="auth-input w-full" value={editName} onChange={event => setEditName(event.target.value)} maxLength={50} required />
                                    <p className="mt-1 text-right text-xs text-slate-400">{editName.length}/50</p>

                                    <label htmlFor="edit-image-tags" className="mb-2 mt-5 text-sm font-semibold text-slate-700">Tags</label>
                                    <InputText id="edit-image-tags" name="tags" style="auth-input w-full" value={editTags} onChange={event => setEditTags(event.target.value)} maxLength={50} required placeholder="Ex.: viagem, natureza, verão" />
                                    <p className="mt-1 text-xs text-slate-400">Separe as tags por vírgula.</p>

                                    <div className="mt-auto flex flex-col-reverse gap-3 pt-8 sm:flex-row sm:justify-end">
                                        <button type="button" onClick={() => setImageToEdit(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancelar</button>
                                        <button type="submit" disabled={loading || !editName.trim() || !editTags.trim()} className="rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-900/15 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Salvando…' : 'Salvar alterações'}</button>
                                    </div>
                                </div>
                            </form>
                        </section>
                    </div>
                )}

                {imageToDelete && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="presentation" onMouseDown={event => event.target === event.currentTarget && setImageToDelete(null)}>
                        <section role="dialog" aria-modal="true" aria-labelledby="delete-image-title" className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
                            <div className="relative h-56 bg-slate-100">
                                <img src={imageToDelete.url} alt={imageToDelete.name ?? 'Prévia da imagem'} className="h-full w-full object-contain" />
                                <button type="button" onClick={() => setImageToDelete(null)} aria-label="Fechar" className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-xl text-white transition hover:bg-black/70">×</button>
                            </div>
                            <div className="p-6">
                                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Excluir da galeria</p>
                                <h2 id="delete-image-title" className="mt-1 truncate text-2xl font-bold text-slate-900">{imageToDelete.name}</h2>
                                <p className="mt-2 text-sm text-slate-500">Tem certeza de que deseja excluir esta imagem?</p>
                                <dl className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-sm">
                                    <div><dt className="text-slate-500">Formato</dt><dd className="mt-1 font-medium text-slate-800">{imageToDelete.extension ?? 'Não informado'}</dd></div>
                                    <div><dt className="text-slate-500">Tamanho</dt><dd className="mt-1 font-medium text-slate-800">{formatImageSize(imageToDelete.size)}</dd></div>
                                    {imageToDelete.tags && <div className="col-span-2"><dt className="text-slate-500">Tags</dt><dd className="mt-1 font-medium text-slate-800">{imageToDelete.tags}</dd></div>}
                                </dl>
                                <div className="mt-6 flex justify-end gap-3">
                                    <button type="button" onClick={() => setImageToDelete(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Manter imagem</button>
                                    <button type="button" onClick={() => imageToDelete.id && deleteImage(imageToDelete.id)} disabled={loading} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60">Excluir imagem</button>
                                </div>
                            </div>
                        </section>
                    </div>
                )}
            </Template>
        </AuthenticatedPage>
    )
}

function formatImageSize(size: number = 0) {
    if (!size) return '0 bytes'
    const units = ['bytes', 'KB', 'MB', 'GB']
    const unit = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1)
    return `${(size / Math.pow(1024, unit)).toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`
}
