import Image from "next/image";

const FILTERS = [
  ["Category", ["All"]],
  ["Sort", ["Newest"]],
] as const;

export function FilterPills() {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map(([label, options]) => (
        <div key={label} className="relative rounded-full soft-fill">
          <select aria-label={label} className="cursor-pointer appearance-none rounded-full bg-transparent py-2 pl-4 pr-9 text-sm focus-ring">
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <Image aria-hidden src="/icons/chevron-right.svg" alt="" width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90" />
        </div>
      ))}
    </div>
  );
}
