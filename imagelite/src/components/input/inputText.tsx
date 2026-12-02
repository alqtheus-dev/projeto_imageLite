import React from "react";

interface InputTextProps {
    style?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
    onBlur?: React.FocusEventHandler<HTMLInputElement>
    placeholder?: string;
    id?: string;
    value?: string;
    type?: string;
    name?: string;
    autoComplete?: string;
    maxLength?: number;
    required?: boolean;

}

export const InputText: React.FC<InputTextProps> = ({
    style, type = "text", ...rest
}) => {
    return (
        <input type={type}
                {...rest}
                className={`${style} border px-3 py-2 rounded-lg text-gray-900`}  />
    )
}
