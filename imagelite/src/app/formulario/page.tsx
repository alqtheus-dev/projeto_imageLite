'use client'

import { InputText, Template, Button, useNotification, FieldError, AuthenticatedPage } from '@/components'
import { useImageService } from '@/resources/image/image.service'
import Link from 'next/link'
import { useFormik } from 'formik'
import { useState } from 'react'
import { FormProps, formScheme, formValidationScheme } from './formScheme'

export default function FormularioPage() {
    const [loading, setLoading] = useState(false)
    const [imagePreview, setImagePreview] = useState<string>()
    const [fileName, setFileName] = useState('')
    const service = useImageService()
    const notification = useNotification()

    const formik = useFormik<FormProps>({
        initialValues: formScheme,
        onSubmit: handleSubmit,
        validationSchema: formValidationScheme,
    })

    async function handleSubmit(dados: FormProps) {
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('file', dados.file)
            formData.append('name', dados.name)
            formData.append('tags', dados.tags)
            await service.salvar(formData)

            if (imagePreview) URL.revokeObjectURL(imagePreview)
            formik.resetForm()
            setImagePreview(undefined)
            setFileName('')
            notification.notify('Imagem enviada para sua galeria!', 'success')
        } catch {
            notification.notify('Não foi possível enviar a imagem. Tente novamente.', 'error')
        } finally {
            setLoading(false)
        }
    }

    function onFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0]
        if (!file) return
        if (imagePreview) URL.revokeObjectURL(imagePreview)
        formik.setFieldValue('file', file)
        formik.setFieldTouched('file', true, false)
        setFileName(file.name)
        setImagePreview(URL.createObjectURL(file))
    }

    return (
        <AuthenticatedPage>
            <Template loading={loading}>
                <main className="mx-auto my-8 max-w-6xl pb-8">
                    <div className="mb-6">
                        <Link href="/galeria" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-700">
                            <span aria-hidden="true">←</span> Voltar para a galeria
                        </Link>
                    </div>

                    <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-indigo-950/[0.06]">
                        <div className="upload-hero relative overflow-hidden px-7 py-8 text-white sm:px-10 sm:py-10">
                            <div className="relative z-10 max-w-2xl">
                                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-100">Sua coleção, do seu jeito</p>
                                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Adicione uma nova imagem</h1>
                                <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">Guarde suas imagens favoritas e encontre tudo com facilidade na sua galeria.</p>
                            </div>
                            <div className="pointer-events-none absolute -right-8 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
                            <div className="pointer-events-none absolute -bottom-28 right-36 h-56 w-56 rounded-full bg-indigo-400/20 blur-2xl" />
                        </div>

                        <form onSubmit={formik.handleSubmit} className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_0.9fr] lg:gap-10">
                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">Nome da imagem <span className="text-indigo-600">*</span></label>
                                    <InputText style="auth-input w-full" id="name" name="name" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.name} placeholder="Ex.: Fim de tarde na praia" />
                                    <FieldError error={formik.touched.name && formik.errors.name} />
                                </div>

                                <div>
                                    <label htmlFor="tags" className="mb-2 block text-sm font-semibold text-slate-700">Tags <span className="text-indigo-600">*</span></label>
                                    <InputText style="auth-input w-full" id="tags" name="tags" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.tags} placeholder="Ex.: praia, viagem, verão" />
                                    <p className="mt-1.5 text-xs text-slate-400">Separe as tags por vírgula para facilitar a busca.</p>
                                    <FieldError error={formik.touched.tags && formik.errors.tags} />
                                </div>

                                <div className="rounded-2xl bg-indigo-50/80 p-4 text-sm text-slate-600">
                                    <div className="flex gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm" aria-hidden="true">i</span>
                                        <p className="leading-6"><strong className="text-slate-800">Dica:</strong> escolha um nome fácil de lembrar e use palavras que ajudem você a encontrar a imagem depois.</p>
                                    </div>
                                </div>

                                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                                    <Link href="/galeria" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancelar</Link>
                                    <Button type="submit" disabled={loading} style="auth-primary min-h-12 px-6 disabled:cursor-wait disabled:opacity-60" label={loading ? 'Enviando…' : 'Adicionar à galeria'} />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">Arquivo da imagem <span className="text-indigo-600">*</span></label>
                                <FieldError error={formik.touched.file && formik.errors.file} />
                                <label htmlFor="image-file" className={`upload-dropzone mt-2 flex min-h-[330px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-5 text-center transition ${imagePreview ? 'border-indigo-200 bg-slate-50' : 'border-indigo-200 bg-indigo-50/40 hover:border-indigo-400 hover:bg-indigo-50'}`}>
                                    {imagePreview ? (
                                        <>
                                            <img src={imagePreview} alt="Prévia da imagem selecionada" className="max-h-64 w-full rounded-xl object-contain" />
                                            <span className="mt-4 max-w-full truncate text-sm font-semibold text-slate-700">{fileName}</span>
                                            <span className="mt-1 text-xs font-medium text-indigo-600">Clique para escolher outra imagem</span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-md shadow-indigo-900/5">
                                                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15.5v3A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-3" />
                                                </svg>
                                            </span>
                                            <span className="text-base font-bold text-slate-800">Escolha uma imagem</span>
                                            <span className="mt-1 text-sm text-slate-500">Clique aqui para procurar no seu dispositivo</span>
                                            <span className="mt-5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm">JPEG, PNG ou GIF · até 4 MB</span>
                                        </>
                                    )}
                                    <input id="image-file" name="file" onChange={onFileUpload} onBlur={() => formik.setFieldTouched('file', true)} type="file" accept="image/jpeg,image/png,image/gif" className="sr-only" />
                                </label>
                            </div>
                        </form>
                    </section>
                </main>
            </Template>
        </AuthenticatedPage>
    )
}
