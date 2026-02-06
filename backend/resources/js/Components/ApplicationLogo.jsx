export default function ApplicationLogo(props) {
    return (
        <div
            {...props}
            className={`flex items-center gap-2 font-semibold text-lg ${props.className ?? ''}`.trim()}
        >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-sm">BG</span>
            <span>BookGlobal</span>
        </div>
    );
}
