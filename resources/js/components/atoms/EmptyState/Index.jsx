const EmptyState = ({message}) => {
    return (
        <div className="border border-dashed border-black p-8 text-center">
            <p className="text-sm text-gray-500">
                {message}
            </p>
        </div>
    );
}

export const LoadingProfile = () => {
    return (
        <div className="p-6 border border-black bg-white">
            Loading profile...
        </div>
    );
};

export const FailedLoadProfile = () =>{
    return (
        <div className="p-6 border border-black bg-white text-red-500">
            Failed to load profile.
        </div>
    );
}

export const ProfileNotFound = () => {
    return (
        <div className="p-6 border border-black bg-white">
            Profile not found.
        </div>
    );
}

export const Loading = ({message}) => {
    return (
        <div className="p-6 border border-black bg-white">
            {message}
        </div>
    );
};

export const FailedLoad = ({message}) =>{
    return (
        <div className="p-6 border border-black bg-white text-red-500">
            {message}
        </div>
    );
}

export const NotFound = ({message}) => {
    return (
        <div className="p-6 border border-black bg-white">
            {message}
        </div>
    );
}

export default EmptyState
