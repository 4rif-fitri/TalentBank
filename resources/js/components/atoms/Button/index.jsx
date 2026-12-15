export const NormalButton = ({handleClick, text}) => {
    return (
        <button type="button" onClick={handleClick}
            className="brutal-button px-4 py-2 text-sm font-bold bg-[#c5f36a] w-full">
            {text}
        </button>
    )
}

export const RedButton = ({handleClick, text}) => {
    return (
        <button type="button" onClick={handleClick}
                className="brutal-button px-4 py-2 text-sm font-bold bg-[#c5f36a] w-full">
            {text}
        </button>
    )
}
