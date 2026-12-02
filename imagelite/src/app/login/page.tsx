'use client'

import { Template, RenderIf, InputText, Button, FieldError, useNotification } from '@/components'
import { useState } from 'react'
import { LoginForm, formScheme, validationScheme, registrationValidationScheme } from './formScheme'
import { useFormik } from 'formik'
import { useAuth } from '@/resources'
import { User, AccessToken, Credentials } from '@/resources/user/user.resource'
import { useRouter } from 'next/navigation'

export default function Login() {
    const [loading, setLoading] = useState(false)
    const [newUserState, setNewUserState] = useState(false)
    const auth = useAuth()
    const notification = useNotification()
    const router = useRouter()

    const { values, handleChange, handleSubmit, errors, resetForm } = useFormik<LoginForm>({
        initialValues: formScheme,
        validationSchema: newUserState ? registrationValidationScheme : validationScheme,
        onSubmit,
    })

    async function onSubmit(form: LoginForm) {
        setLoading(true)
        try {
            if (!newUserState) {
                const credentials: Credentials = { email: form.email, password: form.password }
                const accessToken: AccessToken = await auth.authenticate(credentials)
                auth.initSession(accessToken)
                router.push('/galeria')
                return
            }

            const user: User = { email: form.email, name: form.name, password: form.password }
            await auth.save(user)
            notification.notify('Cadastro realizado com sucesso! Agora você já pode entrar.', 'success')
            resetForm()
            setNewUserState(false)
        } catch (error: any) {
            notification.notify(error?.message || 'Não foi possível concluir a operação. Tente novamente.', 'error')
        } finally {
            setLoading(false)
        }
    }

    function changeMode(isSignUp: boolean) {
        setNewUserState(isSignUp)
        resetForm()
    }

    return (
        <Template loading={loading}>
            <main className="auth-page flex min-h-[calc(100vh-136px)] items-center justify-center px-4 py-12 sm:px-6">
                <section className="auth-card w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-950/10">
                    <div className="auth-card-accent h-2 w-full" />
                    <div className="px-7 py-9 sm:px-10 sm:py-11">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                    <rect x="3" y="3" width="18" height="18" rx="4" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <path d="m21 15-5-5L5 21" />
                                </svg>
                            </div>
                            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">ImageLite</p>
                            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                {newUserState ? 'Crie sua conta' : 'Acesse sua conta'}
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                {newUserState ? 'Cadastre-se para organizar e compartilhar suas imagens.' : 'Entre para acessar sua galeria de imagens.'}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <RenderIf condition={newUserState}>
                                <div>
                                    <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-700">Nome</label>
                                    <InputText style="auth-input w-full" id="name" name="name" value={values.name} onChange={handleChange} placeholder="Como podemos chamar você?" autoComplete="name" />
                                    <FieldError error={errors.name} />
                                </div>
                            </RenderIf>
                            <div>
                                <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">E-mail</label>
                                <InputText style="auth-input w-full" id="email" name="email" type="email" value={values.email} onChange={handleChange} placeholder="voce@exemplo.com" autoComplete="email" />
                                <FieldError error={errors.email} />
                            </div>
                            <div>
                                <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">Senha</label>
                                <InputText style="auth-input w-full" id="password" name="password" type="password" value={values.password} onChange={handleChange} placeholder="Sua senha" autoComplete={newUserState ? 'new-password' : 'current-password'} />
                                <FieldError error={errors.password} />
                            </div>
                            <RenderIf condition={newUserState}>
                                <div>
                                    <label htmlFor="passwordMath" className="mb-1.5 block text-sm font-semibold text-slate-700">Confirme sua senha</label>
                                    <InputText style="auth-input w-full" id="passwordMath" name="passwordMath" type="password" value={values.passwordMath} onChange={handleChange} placeholder="Digite a senha novamente" autoComplete="new-password" />
                                    <FieldError error={errors.passwordMath} />
                                </div>
                            </RenderIf>

                            <div className="flex flex-col gap-3 pt-2">
                                <Button type="submit" disabled={loading} style="auth-primary w-full disabled:cursor-wait disabled:opacity-70" label={loading ? 'Aguarde…' : newUserState ? 'Criar minha conta' : 'Entrar'} />
                                <button type="button" onClick={() => changeMode(!newUserState)} className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700">
                                    {newUserState ? 'Já tem uma conta? Entrar' : 'Ainda não tem conta? Cadastre-se'}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            </main>
        </Template>
    )
}
