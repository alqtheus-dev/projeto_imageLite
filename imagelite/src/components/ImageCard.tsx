'use client'

interface ImageCardProps{
    nome?: string;
    tamanho?: number;
    dataUpload?: string;
    src?: string;
    extension?: string;
    onExcluir?: () => void;
    onEditar?: () => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({nome, dataUpload, src, tamanho, extension, onExcluir, onEditar}: ImageCardProps) =>{
    
    function download(){
        if (!src) return;
        const link = document.createElement('a');
        link.href = src;
        link.download = `${nome ?? 'image'}${extension ? `.${extension.toLowerCase()}` : ''}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
             <div className="group relative h-56 overflow-hidden bg-gray-100">
                <img src={src} onClick={download} className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105" alt={nome ?? "Image"}/>
                <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                    <ActionIcon label="Download" onClick={download}>
                        <path d="M10 1.75a.75.75 0 0 1 .75.75v8.19l2.22-2.22a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 1 1 1.06-1.06l2.22 2.22V2.5a.75.75 0 0 1 .75-.75ZM3.5 14a.75.75 0 0 1 .75.75v1.75h11.5v-1.75a.75.75 0 0 1 1.5 0v2.5a.75.75 0 0 1-.75.75h-13a.75.75 0 0 1-.75-.75v-2.5A.75.75 0 0 1 3.5 14Z" />
                    </ActionIcon>
                    <ActionIcon label="Edit" onClick={onEditar}>
                        <path d="m13.6 3.1 3.3 3.3-9.7 9.7-4.1.8.8-4.1 9.7-9.7Zm1.1-1.1a1.6 1.6 0 0 1 2.3 0l1.1 1.1a1.6 1.6 0 0 1 0 2.3l-.7.7-3.3-3.3.6-.8Z" />
                    </ActionIcon>
                    <ActionIcon label="Delete" onClick={onExcluir} destructive>
                        <path d="M7 3.5V2.75A1.75 1.75 0 0 1 8.75 1h2.5A1.75 1.75 0 0 1 13 2.75v.75h4a.75.75 0 0 1 0 1.5h-.6l-.8 11.1A2 2 0 0 1 13.6 18H6.4a2 2 0 0 1-2-1.9L3.6 5H3a.75.75 0 0 1 0-1.5h4Zm1.5 0h3v-.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25v.75Zm-1.8 2.5.7 10.1a.5.5 0 0 0 .5.4h7.2a.5.5 0 0 0 .5-.4l.7-10.1H6.7Z" />
                    </ActionIcon>
                </div>
             </div>
             <div className="p-4">
                <h5 className="mb-3 truncate text-lg font-semibold text-gray-800" title={nome}>{nome}</h5>
                <div className="space-y-1 text-sm text-gray-500">
                    <p>{formatBytes(tamanho)}</p>
                    <p>{dataUpload}</p>
                    <p>{extension}</p>
                </div>
             </div>
        </div>
    )
}

interface ActionIconProps {
    label: string;
    onClick?: () => void;
    destructive?: boolean;
    children: React.ReactNode;
}

const ActionIcon: React.FC<ActionIconProps> = ({label, onClick, destructive = false, children}) => (
    <button type="button" onClick={onClick} aria-label={label} title={label}
        className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white shadow-lg backdrop-blur-md transition-all hover:scale-110 hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white ${destructive ? 'hover:bg-red-500/80' : ''}`}>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">{children}</svg>
    </button>
);

function formatBytes(bytes: number = 0, decimals = 2){
    if(!+bytes) return '0 bytes'

    const k = 1024
    const dm = decimals < 0 ? 0: decimals
    const sizes = ['Bytes', 'KB', 'MB', 'GB']

    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${parseFloat((bytes / Math.pow(k,i)).toFixed(dm))} ${sizes[i]}`
}
