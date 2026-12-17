
import SearchableSelect from "@/components/atoms/SearchableSelect/SearchableSelect.jsx";
import {
    NormalButton,
    RedButton
} from "@/components/atoms/Button/index.jsx";

const FilterContent = ({
                           handleChange,
                           universityOptions,
                           skillOptions,
                           qualificationOptions,
                           languageOptions,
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

                <SearchableSelect
                    label="University"
                    options={universityOptions}
                    value={filters.university}
                    onChange={(value) =>
                        handleSelectChange("university", value)
                    }
                    isMulti
                />

                <SearchableSelect
                    label="Skill"
                    options={skillOptions}
                    value={filters.skill}
                    onChange={(value) =>
                        handleSelectChange("skill", value)
                    }
                    isMulti
                />

                <SearchableSelect
                    label="Language"
                    options={languageOptions}
                    value={filters.language}
                    onChange={(value) =>
                        handleSelectChange("language", value)
                    }
                    isMulti
                />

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

            <div className="mt-10 space-y-3">

                <NormalButton
                    onClick={handleReset}
                    text="Reset"
                />

                <RedButton
                    onClick={handleFilter}
                    text="Filter"
                />

            </div>
        </>
    );
};

export default FilterContent;
