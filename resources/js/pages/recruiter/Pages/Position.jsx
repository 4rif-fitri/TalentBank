
import { useState } from "react";
import { NormalButton } from "@/components/atoms/Button/index.jsx";

const initialPositions = [
    {
        id: 1,
        name: "dignissimos",
        createdAt: "10 December 2026",
        location: "506 Kshlerin Prairie Apt. 554 Luishaven, OH 67187",
        type: "Full-Time",
        department: "rerum",
        people: "1 person",
        candidates: [
            {
                id: 1,
                name: "Mr. Brandon Mayer",
                skills: ["React.js", "Laravel"],
                status: "Added",
            },
        ],
    },
];

const Position = () => {
    const [positions, setPositions] = useState(initialPositions);
    const [selectedPosition, setSelectedPosition] = useState(initialPositions[0]);

    const [showDrawer, setShowDrawer] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    const [positionName, setPositionName] = useState("");
    const [modalMode, setModalMode] = useState("add");

    // Open Add Modal
    const openAddModal = () => {
        setModalMode("add");
        setPositionName("");
        setShowModal(true);
    };

    // Open Edit Modal
    const openEditModal = () => {
        setModalMode("edit");
        setPositionName(selectedPosition.name);
        setShowMenu(false);
        setShowModal(true);
    };

    // Add / Update Position
    const handleSavePosition = (e) => {
        e.preventDefault();

        if (!positionName.trim()) return;

        if (modalMode === "add") {
            const newPosition = {
                id: Date.now(),
                name: positionName.trim(),
                createdAt: new Date().toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                }),
                location: "Location not specified",
                type: "Full-Time",
                department: "General",
                people: "0 person",
                candidates: [],
            };

            setPositions((prev) => [...prev, newPosition]);
            setSelectedPosition(newPosition);
        } else {
            const updatedPosition = {
                ...selectedPosition,
                name: positionName.trim(),
            };

            setPositions((prev) =>
                prev.map((item) =>
                    item.id === selectedPosition.id
                        ? updatedPosition
                        : item
                )
            );

            setSelectedPosition(updatedPosition);
        }

        setShowModal(false);
        setPositionName("");
    };

    // Delete Position
    const handleDeletePosition = () => {
        const remainingPositions = positions.filter(
            (item) => item.id !== selectedPosition.id
        );

        setPositions(remainingPositions);
        setSelectedPosition(remainingPositions[0] || null);
        setShowMenu(false);
    };

    // Select Position
    const handleSelectPosition = (position) => {
        setSelectedPosition(position);
        setShowDrawer(false);
        setShowMenu(false);
    };

    // Sidebar content
    const PositionList = () => (
        <div className="h-full flex flex-col">

            {/* Add Position */}
            <div className="shrink-0">
                <NormalButton
                    onClick={openAddModal}
                    text="Add Position"
                />
            </div>

            {/* Position List */}
            <div className="space-y-4 mt-4 overflow-y-auto pb-5">

                {positions.map((position) => (
                    <button
                        key={position.id}
                        onClick={() => handleSelectPosition(position)}
                        className={`
                            w-full flex items-center gap-3 p-3
                            bg-white border-2 border-[#111827]
                            shadow-[3px_3px_0px_#111827]
                            text-left transition
                            ${
                            selectedPosition?.id === position.id
                                ? "ring-2 ring-blue-300"
                                : "hover:bg-gray-50"
                        }
                        `}
                    >
                        {/* Folder */}
                        <div className="w-[72px] h-[72px] shrink-0 border border-gray-200 flex items-center justify-center">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="27"
                                height="27"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            </svg>
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-sm text-gray-900 truncate">
                                {position.name}
                            </h3>

                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Created {position.createdAt}
                            </p>
                        </div>

                        {/* Arrow */}
                        <span className="text-xl font-bold pr-1">
                            →
                        </span>
                    </button>
                ))}

                {positions.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-8">
                        No positions available.
                    </p>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen">

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-5">

                <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827]">
                    Positions
                </h1>

                {/* Mobile Positions Button */}
                <button
                    onClick={() => setShowDrawer(true)}
                    className="lg:hidden shrink-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        <path d="M3 4h18l-7 8v7l-4 2v-9z" />
                    </svg>

                    Positions
                </button>
            </div>

            {/* Main Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-[410px_minmax(0,1fr)] gap-8">

                {/* Desktop Sidebar */}
                <aside className="hidden lg:block">
                    <PositionList />
                </aside>

                {/* Right Content */}
                <main className="min-w-0">

                    {selectedPosition ? (
                        <div className="bg-white border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-4 sm:p-6 md:p-8">

                            {/* Position Header */}
                            <div className="flex justify-between items-start gap-3 mb-6">

                                <div className="min-w-0">
                                    <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 break-words">
                                        {selectedPosition.name}
                                    </h2>

                                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                                        Location: {selectedPosition.location}
                                    </p>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {[
                                            selectedPosition.type,
                                            selectedPosition.department,
                                            selectedPosition.people,
                                        ].map((tag, index) => (
                                            <span
                                                key={index}
                                                className="px-2 py-1 text-xs font-semibold border border-gray-300 rounded-md text-gray-800"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* More Options */}
                                <div className="relative shrink-0">

                                    <button
                                        onClick={() => setShowMenu(!showMenu)}
                                        className="p-2 hover:bg-gray-100 rounded-md"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                        >
                                            <circle cx="12" cy="5" r="1.8" />
                                            <circle cx="12" cy="12" r="1.8" />
                                            <circle cx="12" cy="19" r="1.8" />
                                        </svg>
                                    </button>

                                    {showMenu && (
                                        <div className="absolute right-0 top-10 z-20 bg-white border border-gray-200 shadow-lg rounded-md w-36">

                                            <button
                                                onClick={openEditModal}
                                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                            >
                                                Edit Position
                                            </button>

                                            <button
                                                onClick={handleDeletePosition}
                                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Candidates Table */}
                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[430px] text-sm text-left">

                                    <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="py-3 px-2 font-bold text-gray-900">
                                            Candidate
                                        </th>

                                        <th className="py-3 px-2 font-bold text-gray-900">
                                            Skills
                                        </th>

                                        <th className="py-3 px-2 font-bold text-gray-900">
                                            Status
                                        </th>

                                        <th className="py-3 px-2 font-bold text-gray-900">
                                            Actions
                                        </th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {selectedPosition.candidates.map((candidate) => (
                                        <tr
                                            key={candidate.id}
                                            className="border-b border-gray-200"
                                        >
                                            <td className="py-3 px-2 font-semibold text-gray-900 whitespace-nowrap">
                                                {candidate.name}
                                            </td>

                                            <td className="py-3 px-2">
                                                {candidate.skills.join(", ")}
                                            </td>

                                            <td className="py-3 px-2">
                                                    <span className="inline-block bg-gray-200 text-gray-600 px-2 py-2 text-xs font-semibold">
                                                        {candidate.status}
                                                    </span>
                                            </td>

                                            <td className="py-3 px-2">
                                                <button
                                                    className="border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-100"
                                                    title="More actions"
                                                >
                                                    •••
                                                </button>
                                            </td>
                                        </tr>
                                    ))}

                                    {selectedPosition.candidates.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="text-center py-8 text-gray-500"
                                            >
                                                No candidates found.
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>

                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white border-2 border-[#111827] p-8 text-center">
                            <p className="text-gray-500">
                                Select a position to view details.
                            </p>
                        </div>
                    )}
                </main>
            </div>

            {/* Mobile Drawer */}
            {showDrawer && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setShowDrawer(false)}
                >
                    <aside
                        onClick={(e) => e.stopPropagation()}
                        className="absolute left-0 top-0 h-full w-[80%] max-w-[380px] bg-white p-5 shadow-xl overflow-y-auto animate-in slide-in-from-left duration-200"
                    >
                        <PositionList />
                    </aside>
                </div>
            )}

            {/* Add / Edit Modal */}
            {showModal && (
                <div
                    onClick={() => setShowModal(false)}
                    className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white w-full max-w-md p-6 rounded-xl shadow-xl"
                    >
                        <h2 className="text-xl font-bold mb-5">
                            {modalMode === "add" ? "Add Position" : "Edit Position"}
                        </h2>

                        <form onSubmit={handleSavePosition}>

                            <label className="block text-sm font-semibold mb-2">
                                Position Name
                            </label>

                            <input
                                type="text"
                                value={positionName}
                                onChange={(e) => setPositionName(e.target.value)}
                                placeholder="Enter position name"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
                                required
                            />

                            <div className="flex justify-end gap-3 mt-6">

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                                >
                                    Save
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Position;
