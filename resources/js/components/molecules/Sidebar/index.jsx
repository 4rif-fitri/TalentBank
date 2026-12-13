
import { NavLink } from "react-router-dom";

export default function Sidebar({ sidebarOpen, closeSidebar, menuItems }) {
    return (
        <aside
            className={`sidebar brutal-border bg-[#f3f2f7] flex flex-col shrink-0
                fixed inset-y-0 left-0 z-[60] w-[270px]
                transition-transform duration-300
                ${sidebarOpen ? "sidebar-open" : ""}
                lg:sticky lg:top-0 lg:h-screen lg:translate-x-0`}
        >
            <div className="p-5 border-b border-black">
                <h1 className="font-black text-xl tracking-tight">
                    TalentBank
                </h1>
            </div>

            <div className="px-4 pt-6">
                <p className="text-[10px] font-black tracking-widest text-gray-500 mb-3">
                    MAIN MENU
                </p>
            </div>

            <nav className="px-3 space-y-2 flex-1">
                {menuItems.map((item) => (
                    <NavLink key={item.path} to={item.path}
                        end={item.path === "/"}
                        onClick={closeSidebar}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? "active" : ""}`
                        }
                    >
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
