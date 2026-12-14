
import { useState } from "react";

import StatCard from "@/components/atoms/StatCard/Index.jsx";
import TabNavigation from "@/components/molecules/TabNavigation/Index.jsx";

import { Eye, Pencil, Trash2, X } from "lucide-react";

const initialOrders = [
    {
        id: 1,
        order: "ORD-1001",
        customer: "Northwind Supply",
        email: "orders@northwind.test",
        date: "2026-11-30",
        payment: "Card",
        total: "1326",
        status: "Pending",
        address: "12 Foundry Street, Unit 1, Rotterdam, NL",
    },
    {
        id: 2,
        order: "ORD-1002",
        customer: "Rina Kaur",
        email: "rina@brutalism.test",
        date: "2026-11-29",
        payment: "PayPal",
        total: "640",
        status: "Processing",
        address: "Rotterdam, NL",
    },
    {
        id: 3,
        order: "ORD-1003",
        customer: "Harbour Logistics",
        email: "buy@harbour.test",
        date: "2026-11-28",
        payment: "Bank transfer",
        total: "806",
        status: "Shipped",
        address: "Amsterdam, NL",
    },
    {
        id: 4,
        order: "ORD-1004",
        customer: "Jonas Tiller",
        email: "jonas@brutalism.test",
        date: "2026-11-27",
        payment: "Card",
        total: "536",
        status: "Delivered",
        address: "Utrecht, NL",
    },
    {
        id: 5,
        order: "ORD-1005",
        customer: "Quarry Media",
        email: "hello@quarry.test",
        date: "2026-11-26",
        payment: "PayPal",
        total: "476",
        status: "Delivered",
        address: "Den Haag, NL",
    },
    {
        id: 6,
        order: "ORD-1006",
        customer: "Mila Novak",
        email: "mila@brutalism.test",
        date: "2026-11-25",
        payment: "Bank transfer",
        total: "444",
        status: "Cancelled",
        address: "Leiden, NL",
    },
    {
        id: 7,
        order: "ORD-1007",
        customer: "Lanternfish Co",
        email: "team@lanternfish.test",
        date: "2026-11-24",
        payment: "Card",
        total: "796",
        status: "Pending",
        address: "Delft, NL",
    },
    {
        id: 8,
        order: "ORD-1008",
        customer: "Omar Haddad",
        email: "omar@brutalism.test",
        date: "2026-11-23",
        payment: "PayPal",
        total: "416",
        status: "Processing",
        address: "Eindhoven, NL",
    },
];

const Interviews = () => {
    const [activeTab, setActiveTab] = useState("Pending");
    const [orders, setOrders] = useState(initialOrders);
    const [selectedRows, setSelectedRows] = useState([]);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);

    const tabs = [
        { id: "Pending", label: "Pending" },
        { id: "Accept", label: "Accept" },
        { id: "Reject", label: "Reject" },
    ];

    // Filter table
    const filteredOrders = orders.filter((item) => {
        if (activeTab === "Pending") {
            return ["Pending", "Processing"].includes(item.status);
        }

        if (activeTab === "Accept") {
            return ["Shipped", "Delivered"].includes(item.status);
        }

        if (activeTab === "Reject") {
            return item.status === "Cancelled";
        }

        return true;
    });

    // Select all
    const handleSelectAll = (checked) => {
        setSelectedRows(
            checked ? filteredOrders.map((item) => item.id) : []
        );
    };

    // Select individual row
    const handleSelectRow = (id) => {
        setSelectedRows((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const isAllSelected =
        filteredOrders.length > 0 &&
        filteredOrders.every((item) => selectedRows.includes(item.id));

    // Status badge
    const getStatusClass = (status) => {
        const styles = {
            Pending: "bg-amber-300 border-amber-500",
            Processing: "bg-yellow-300 border-yellow-500",
            Shipped: "bg-sky-300 border-sky-500",
            Delivered: "bg-green-300 border-green-500",
            Cancelled: "bg-red-300 border-red-500",
        };

        return styles[status] ?? "bg-gray-300 border-gray-500";
    };

    // Open edit modal
    const handleEdit = (order) => {
        setEditingOrder({ ...order });
        setIsModalOpen(true);
    };

    // Close modal
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingOrder(null);
    };

    // Update form state
    const handleChange = (e) => {
        const { name, value } = e.target;

        setEditingOrder((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Save edited order
    const handleSave = (e) => {
        e.preventDefault();

        setOrders((previous) =>
            previous.map((order) =>
                order.id === editingOrder.id
                    ? { ...editingOrder }
                    : order
            )
        );

        closeModal();
    };

    // Delete order
    const handleDelete = (order) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${order.order}?`
        );

        if (!confirmed) return;

        setOrders((previous) =>
            previous.filter((item) => item.id !== order.id)
        );

        setSelectedRows((previous) =>
            previous.filter((id) => id !== order.id)
        );
    };

    const handleView = (order) => {
        console.log("View order:", order);
    };

    return (
        <div className="space-y-8">

            {/* Page Header */}
            <section>
                <h1 className="text-3xl font-bold text-[#101B2D] mt-2">
                    Interviews
                </h1>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5">
                    <StatCard />
                    <StatCard />
                    <StatCard />
                </div>

                {/* Table Section */}
                <section className="border border-black bg-white brutal-shadow mt-5">

                    <TabNavigation
                        tabs={tabs}
                        activeTab={activeTab}
                        setActiveTab={(tab) => {
                            setActiveTab(tab);
                            setSelectedRows([]);
                        }}
                    />

                    <div className="w-full overflow-x-auto px-4 pb-4">
                        <table className="w-full min-w-[900px] border-collapse text-sm">

                            <thead>
                            <tr className="border-b border-black text-left text-gray-500 uppercase text-xs">
                                <th className="py-4 px-2 w-12">
                                    <input
                                        type="checkbox"
                                        checked={isAllSelected}
                                        onChange={(e) =>
                                            handleSelectAll(e.target.checked)
                                        }
                                        className="w-4 h-4 accent-black cursor-pointer"
                                    />
                                </th>

                                <th className="py-4 px-3">Order</th>
                                <th className="py-4 px-3">Customer</th>
                                <th className="py-4 px-3">Date</th>
                                <th className="py-4 px-3">Payment</th>
                                <th className="py-4 px-3">Total</th>
                                <th className="py-4 px-3">Status</th>
                                <th className="py-4 px-3 text-right">Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredOrders.map((item) => (
                                <tr
                                    key={item.id}
                                    className="border-b border-black last:border-b-0 hover:bg-gray-50"
                                >
                                    <td className="py-3 px-2">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.includes(item.id)}
                                            onChange={() =>
                                                handleSelectRow(item.id)
                                            }
                                            className="w-4 h-4 accent-black cursor-pointer"
                                        />
                                    </td>

                                    <td className="py-3 px-3">
                                            <span className="font-bold text-xs">
                                                {item.order}
                                            </span>
                                    </td>

                                    <td className="py-3 px-3">
                                        <div className="font-semibold text-gray-900">
                                            {item.customer}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {item.email}
                                        </div>
                                    </td>

                                    <td className="py-3 px-3 whitespace-nowrap">
                                        {new Date(item.date + "T00:00:00").toLocaleDateString(
                                            "en-US",
                                            {
                                                month: "short",
                                                day: "numeric",
                                                year: "numeric",
                                            }
                                        )}
                                    </td>

                                    <td className="py-3 px-3">
                                        {item.payment}
                                    </td>

                                    <td className="py-3 px-3 font-medium">
                                        ${Number(item.total).toLocaleString("en-US")}
                                    </td>

                                    <td className="py-3 px-3">
                                            <span
                                                className={`inline-block border px-2 py-1 text-[11px] font-semibold rounded-sm ${getStatusClass(item.status)}`}
                                            >
                                                {item.status}
                                            </span>
                                    </td>

                                    <td className="py-3 px-3">
                                        <div className="flex justify-end items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => handleView(item)}
                                                title="View"
                                                className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                            >
                                                <Eye size={15} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleEdit(item)}
                                                title="Edit"
                                                className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"
                                            >
                                                <Pencil size={15} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item)}
                                                title="Delete"
                                                className="w-8 h-8 border border-black rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredOrders.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="text-center py-10 text-gray-500">
                                        No records found.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </section>

            {/* EDIT ORDER MODAL */}
            {isModalOpen && editingOrder && (
                <div
                    className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="w-full max-w-[460px] bg-white border border-black shadow-[6px_6px_0_#000]">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-black">
                            <h2 className="text-base font-bold text-black">
                                Edit order
                            </h2>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="w-8 h-8 rounded-full border border-black flex items-center justify-center hover:bg-black hover:text-white transition"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handleSave}>

                            <div className="grid grid-cols-2 gap-x-4 gap-y-3 p-5">

                                {/* Order Number */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Order number
                                    </label>

                                    <input
                                        type="text"
                                        name="order"
                                        value={editingOrder.order}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>

                                {/* Date */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Date
                                    </label>

                                    <input
                                        type="date"
                                        name="date"
                                        value={editingOrder.date}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>

                                {/* Customer */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Customer
                                    </label>

                                    <input
                                        type="text"
                                        name="customer"
                                        value={editingOrder.customer}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Email
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={editingOrder.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>

                                {/* Total */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Total ($)
                                    </label>

                                    <input
                                        type="number"
                                        name="total"
                                        value={editingOrder.total}
                                        onChange={handleChange}
                                        min="0"
                                        required
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>

                                {/* Payment */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Payment
                                    </label>

                                    <select
                                        name="payment"
                                        value={editingOrder.payment}
                                        onChange={handleChange}
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black bg-white"
                                    >
                                        <option value="Card">Card</option>
                                        <option value="PayPal">PayPal</option>
                                        <option value="Bank transfer">Bank transfer</option>
                                    </select>
                                </div>

                                {/* Status */}
                                <div>
                                    <label className="block text-sm mb-1.5">
                                        Status
                                    </label>

                                    <select
                                        name="status"
                                        value={editingOrder.status}
                                        onChange={handleChange}
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black bg-white"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Processing">Processing</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>

                                {/* Shipping Address */}
                                <div className="col-span-2">
                                    <label className="block text-sm mb-1.5">
                                        Shipping address
                                    </label>

                                    <input
                                        type="text"
                                        name="address"
                                        value={editingOrder.address}
                                        onChange={handleChange}
                                        className="w-full h-[39px] border border-black px-3 text-sm outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex justify-end gap-3 px-5 py-3.5 border-t border-black">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="border border-black px-5 py-2 text-sm font-medium hover:bg-gray-100 transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="border border-black bg-[#c5f36a] px-5 py-2 text-sm font-semibold hover:bg-[#b3e653] transition"
                                >
                                    Save order
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Interviews;
