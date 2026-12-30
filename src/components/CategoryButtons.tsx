import React from "react";
import { CATEGORIES } from "../data/topics";
import { CategoryDef } from "../types";
import { ArrowRight } from "lucide-react";

interface CategoryButtonsProps {
  onSelectCategory: (question: string) => void;
  disabled?: boolean;
}

export const CategoryButtons: React.FC<CategoryButtonsProps> = ({
  onSelectCategory,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="mb-2 px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Core Civic Areas
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {CATEGORIES.map((category: CategoryDef) => (
          <button
            key={category.id}
            id={`category-btn-${category.id}`}
            type="button"
            disabled={disabled}
            onClick={() => onSelectCategory(category.starterQuestion)}
            className={`group text-left p-3 rounded-xl border transition-all duration-150 flex flex-col justify-between ${
              category.colorClass
            } ${
              disabled
                ? "opacity-50 cursor-not-allowed"
                : "hover:shadow-xs active:scale-[0.98] cursor-pointer"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xl" role="img" aria-label={category.name}>
                {category.emoji}
              </span>
              <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-0.5 text-slate-500" />
            </div>
            <div className="mt-2">
              <span className="text-xs font-bold leading-tight block">
                {category.name}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
