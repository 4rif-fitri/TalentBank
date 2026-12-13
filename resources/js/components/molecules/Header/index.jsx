import {NavLink} from "react-router-dom";

const Header = ({setSidebarOpen, setProfileOpen, profileOpen, handleLogout}) => {
    return (
        <header className="h-[70px] bg-[#f3f2f7] brutal-border header sticky top-0 z-40 flex items-center px-4 md:px-6 gap-4">

            <button onClick={() => setSidebarOpen(true)}
                className="brutal-button w-10 h-10 flex items-center justify-center text-xl lg:hidden">
                ☰
            </button>

            <div className="ml-auto flex items-center gap-2">

                <div className="relative">
                    <button onClick={() => setProfileOpen(!profileOpen)}
                        className="w-10 h-10 rounded-full brutal-button bg-[#c5f36a] flex items-center justify-center font-bold">
                        ST
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 top-12 w-48 bg-white border brutal-shadow z-50 p-2">
                            <NavLink
                                to="/profile"
                                onClick={() => setProfileOpen(false)}
                                className="block p-3 text-sm font-bold hover:bg-[#c5f36a]"
                            >
                                My Profile
                            </NavLink>

                            <NavLink
                                to="/settings"
                                onClick={() => setProfileOpen(false)}
                                className="block p-3 text-sm font-bold hover:bg-[#c5f36a]"
                            >
                                Settings
                            </NavLink>

                            <button
                                onClick={handleLogout}
                                className="block w-full text-left p-3 text-sm font-bold text-red-600 hover:bg-red-50"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
export default Header
