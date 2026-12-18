
import SearchableSelect from "@/components/atoms/SearchableSelect/SearchableSelect.jsx";

const FilterContent = ({
                           handleChange,
                           universityOptions = [],
                           skillOptions = [],
                           qualificationOptions = [],
                           languageOptions = [],
                           handleReset,
                           handleFilter,
                           filters,
                           setFilters,
                           setCurrentPage,
                       }) => {

    const handleSelectChange = (name, value) => {
        setFilters((prev) => ({
            ...prev,
            [name]: value || [],
        }));

        setCurrentPage(1);
    };

    return (
        <>
            <div className="space-y-5">

                {/* NAME */}
                <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">
                        Name
                    </label>

                    <input
                        type="text"
                        name="name"
                        value={filters.name}
                        onChange={handleChange}
                        placeholder="Search name..."
                        className="w-full border px-3 py-3 outline-none focus:border-blue-500"
                    />
                </div>

                {/* UNIVERSITY */}
                <SearchableSelect
                    label="University"
                    options={universityOptions}
                    value={filters.university}
                    onChange={(value) =>
                        handleSelectChange("university", value)
                    }
                    isMulti
                />

                {/* SKILL */}
                <SearchableSelect
                    label="Skill"
                    options={skillOptions}
                    value={filters.skill}
                    onChange={(value) =>
                        handleSelectChange("skill", value)
                    }
                    isMulti
                />

                {/* LANGUAGE */}
                <SearchableSelect
                    label="Language"
                    options={languageOptions}
                    value={filters.language}
                    onChange={(value) =>
                        handleSelectChange("language", value)
                    }
                    isMulti
                />

                {/* QUALIFICATIONS */}
                <SearchableSelect
                    label="Qualifications"
                    options={qualificationOptions}
                    value={filters.qualifications}
                    onChange={(value) =>
                        handleSelectChange("qualifications", value)
                    }
                    isMulti
                />

            </div>

            {/* BUTTONS */}
            <div className="mt-10 space-y-3">

                <button
                    type="button"
                    onClick={handleReset}
                    className="w-full border-2 border-[#101B2D] bg-white py-3 font-bold shadow-[2px_2px_0px_#000]"
                >
                    Reset
                </button>

                <button
                    type="button"
                    onClick={handleFilter}
                    className="w-full border-2 border-[#101B2D] bg-[#c5f36a] py-3 font-bold shadow-[2px_2px_0px_#000]"
                >
                    Filter
                </button>

            </div>
        </>
    );
};

export default FilterContent;
