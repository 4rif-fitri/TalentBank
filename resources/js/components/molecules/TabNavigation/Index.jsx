const TabNavigation = ({activeTab, tabs, setActiveTab}) => {
    return (
        <div className="flex overflow-x-auto border-b border-black">

            {tabs.map((tab) => (
                <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
                        className={`
                            relative shrink-0 px-5 md:px-7 py-4
                            text-sm font-bold whitespace-nowrap
                            border-r border-black transition-all
                            ${activeTab === tab.id ? "bg-[#c5f36a]" : "bg-white hover:bg-[#f3f2f7]"}`}>
                    {tab.label}

                    {activeTab === tab.id && (
                        <span className="absolute bottom-0 left-0 w-full h-[3px] bg-black" />
                    )}
                </button>
            ))}

        </div>
    )
}
export default TabNavigation
