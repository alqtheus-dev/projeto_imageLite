'use client'

interface ImageCardProps{
    nome?: string;
    tamanho?: number;
    dataUpload?: string;
    src?: string;
    extension?: string;
    tags?: string;
    onExcluir?: () => void;
    onEditar?: () => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({nome, dataUpload, src, tamanho, extension, tags, onExcluir, onEditar}: ImageCardProps) =>{
    
    function download(){
        if (!src) return;
        const link = document.createElement('a');
        link.href = src;
        link.download = `${nome ?? 'imagem'}${extension ? `.${extension.toLowerCase()}` : ''}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    return (
        <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.08]">
             <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                <img src={src} onClick={download} className="h-full w-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-[1.04]" alt={nome ?? "Imagem da galeria"}/>
                {extension && <span className="absolute left-3 top-3 rounded-full border border-white/40 bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-sm backdrop-blur">{extension}</span>}
                <div className="absolute inset-0 flex items-center justify-center gap-3 bg-slate-950/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                    <ActionIcon label="Baixar imagem" onClick={download}>
                        <path d="M10 1.75a.75.75 0 0 1 .75.75v8.19l2.22-2.22a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 1 1 1.06-1.06l2.22 2.22V2.5a.75.75 0 0 1 .75-.75ZM3.5 14a.75.75 0 0 1 .75.75v1.75h11.5v-1.75a.75.75 0 0 1 1.5 0v2.5a.75.75 0 0 1-.75.75h-13a.75.75 0 0 1-.75-.75v-2.5A.75.75 0 0 1 3.5 14Z" />
                    </ActionIcon>
                    <ActionIcon label="Editar imagem" onClick={onEditar}>
                        <path d="m13.6 3.1 3.3 3.3-9.7 9.7-4.1.8.8-4.1 9.7-9.7Zm1.1-1.1a1.6 1.6 0 0 1 2.3 0l1.1 1.1a1.6 1.6 0 0 1 0 2.3l-.7.7-3.3-3.3.6-.8Z" />
                    </ActionIcon>
                    <ActionIcon label="Excluir imagem" onClick={onExcluir} destructive>
                        <path d="M7 3.5V2.75A1.75 1.75 0 0 1 8.75 1h2.5A1.75 1.75 0 0 1 13 2.75v.75h4a.75.75 0 0 1 0 1.5h-.6l-.8 11.1A2 2 0 0 1 13.6 18H6.4a2 2 0 0 1-2-1.9L3.6 5H3a.75.75 0 0 1 0-1.5h4Zm1.5 0h3v-.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25v.75Zm-1.8 2.5.7 10.1a.5.5 0 0 0 .5.4h7.2a.5.5 0 0 0 .5-.4l.7-10.1H6.7Z" />
                    </ActionIcon>
                </div>
             </div>
             <div className="p-4">
                <h2 className="truncate text-base font-bold text-slate-900" title={nome}>{nome || 'Imagem sem título'}</h2>
                {tags && <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500" title={tags}>{tags}</p>}
                {!tags && <p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">Sem tags</p>}
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>{formatBytes(tamanho)}</span>
                    <span>{formatDate(dataUpload)}</span>
                </div>
             </div>
        </article>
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

function formatBytes(bytes: number = 0, decimals = 1){
    if(!+bytes) return '0 bytes'

    const k = 1024
    const dm = decimals < 0 ? 0: decimals
    const sizes = ['bytes', 'KB', 'MB', 'GB']

    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${parseFloat((bytes / Math.pow(k,i)).toFixed(dm))} ${sizes[Math.min(i, sizes.length - 1)]}`
}

function formatDate(value?: string) {
    if (!value) return 'Data indisponível'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}
