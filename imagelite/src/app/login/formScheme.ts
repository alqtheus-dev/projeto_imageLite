import * as Yup from 'yup'

export interface LoginForm {
    name?: string;
    email: string;
    password: string;
    passwordMath?: string;
}

export const validationScheme = Yup.object().shape({
    email: Yup.string().trim().required('Informe seu e-mail.').email('Digite um e-mail válido.'),
    password: Yup.string().required('Informe sua senha.').min(8, 'A senha deve ter pelo menos 8 caracteres.'),
})

export const registrationValidationScheme = validationScheme.shape({
    name: Yup.string().trim().required('Informe seu nome.'),
    passwordMath: Yup.string().required('Confirme sua senha.').oneOf([Yup.ref('password')], 'As senhas não coincidem.'),
})

export const formScheme: LoginForm = {email: '', name: '', password: '', passwordMath: ''}
