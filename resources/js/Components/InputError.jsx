export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p
            role="alert"
            {...props}
            className={'text-sm font-medium text-rust ' + className}
        >
            {message}
        </p>
    ) : null;
}
