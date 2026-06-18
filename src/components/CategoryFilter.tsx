'use client';

const categories = ['All', 'Education', 'Sports', 'Work', 'Personal', 'Other'];

interface CategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 my-6">
      {categories.map((category) => {
        const isActive = selectedCategory === category;
        return (
          <button
            key={category}
            onClick={() => onSelectCategory(category)}
            className={`px-4 py-2 text-sm font-medium rounded-full border transition-all duration-200 shadow-sm ${
              isActive
                ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
