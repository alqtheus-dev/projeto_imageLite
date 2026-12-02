import * as Yup from 'yup'

export interface FormProps{
    name: string;
    tags: string;
    file: string | Blob;
}

export const formScheme: FormProps = { name: '', tags: '', file: ''}

export const formValidationScheme = Yup.object().shape({
    name: Yup.string().trim()
            .required('Informe o nome da imagem.')
            .max(50, 'O nome deve ter no máximo 50 caracteres.'),
    tags: Yup.string().trim()
            .required('Informe ao menos uma tag.')
            .max(50, 'As tags devem ter no máximo 50 caracteres.'),
    file: Yup.mixed<Blob>()
            .required('Selecione uma imagem para continuar.')
            .test('size', 'A imagem deve ter no máximo 4 MB.', (file) => {
                return !file || file.size <= 4000000;
            })
            .test('type', 'Formatos aceitos: JPEG, PNG ou GIF.', (file) => {
                return !file || ['image/jpeg', 'image/png', 'image/gif'].includes(file.type);
            })

})
