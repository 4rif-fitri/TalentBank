
import { useState } from "react";
import Select from "react-select";

const SearchableSelect = ({
                              label,
                              options = [],
                              value,
                              onChange,
                              isMulti = false,
                          }) => {
    const [inputValue, setInputValue] = useState("");

    const handleInputChange = (newValue, actionMeta) => {
        if (actionMeta.action === "input-change") {
            setInputValue(newValue);
        }

        if (actionMeta.action === "menu-close") {
            setInputValue("");
        }

        return newValue;
    };

    const handleChange = (selectedValue) => {
        onChange(selectedValue);
        setInputValue("");
    };

    return (
        <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">
                {label}
            </label>

            <Select
                options={options}
                value={value}
                onChange={handleChange}
                inputValue={inputValue}
                onInputChange={handleInputChange}
                isMulti={isMulti}
                isSearchable
                isClearable
                closeMenuOnSelect={!isMulti}
                placeholder="Select or type..."
                className="text-sm border"
                classNamePrefix="react-select"
                menuPortalTarget={
                    typeof document !== "undefined"
                        ? document.body
                        : null
                }
                styles={{
                    control: (base, state) => ({
                        ...base,
                        minHeight: "48px",
                        borderColor: state.isFocused
                            ? "#3b82f6"
                            : "#d1d5db",
                        boxShadow: "none",
                        "&:hover": {
                            borderColor: "#3b82f6",
                        },
                    }),
                    multiValue: (base) => ({
                        ...base,
                        backgroundColor: "#dbeafe",
                        borderRadius: "4px",
                    }),
                    multiValueLabel: (base) => ({
                        ...base,
                        color: "#1e40af",
                        fontWeight: 600,
                    }),
                    menuPortal: (base) => ({
                        ...base,
                        zIndex: 9999,
                    }),
                    menu: (base) => ({
                        ...base,
                        zIndex: 9999,
                    }),
                    option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isSelected
                            ? "#2563eb"
                            : state.isFocused
                                ? "#eff6ff"
                                : "white",
                        color: state.isSelected ? "white" : "#374151",
                        cursor: "pointer",
                    }),
                }}
            />
        </div>
    );
};

export default SearchableSelect;
