import SearchableSelect from "@/components/atoms/SearchableSelect/SearchableSelect.jsx";
import {NormalButton, RedButton} from "@/components/atoms/Button/index.jsx";

const FilterContent = ({
    handleChange, universityOptions, setCurrentPage,
    skillOptions, qualificationOptions, handleReset,
    setShowFilters, filters, languageOptions
                       }) => {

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
                    onChange={(value) => {
                        setFilters((prev) => ({
                            ...prev,
                            university: value,
                        }));
                        setCurrentPage(1);
                    }}
                />

                {/* SKILL */}

                <SearchableSelect
                    label="Skill"
                    options={skillOptions}
                    value={filters.skill}
                    onChange={(value) => {
                        setFilters((prev) => ({
                            ...prev,
                            skill: value || [],
                        }));
                        setCurrentPage(1);
                    }}
                    isMulti
                />

                {/* LANGUAGE */}

                <SearchableSelect
                    label="Language"
                    options={languageOptions}
                    value={filters.language}
                    onChange={(value) => {
                        setFilters((prev) => ({
                            ...prev,
                            language: value || [],
                        }));
                        setCurrentPage(1);
                    }}
                    isMulti
                />

                <SearchableSelect
                    label="Qualifications"
                    options={qualificationOptions}
                    value={filters.qualifications}
                    onChange={(value) => {
                        setFilters((prev) => ({
                            ...prev,
                            qualifications: value || [],
                        }));
                        setCurrentPage(1);
                    }}
                    isMulti
                />

            </div>

            {/* BUTTONS */}

            <div className="mt-10 space-y-3">

                <NormalButton
                    onClick={handleReset}
                    text={"Reset"}
                />

                <RedButton
                    text={"Filter"}
                    onClick={
                        () => {
                            setCurrentPage(1);
                            setShowFilters(false);
                        }
                    }
                />

            </div>
        </>
    )
}
export default FilterContent
