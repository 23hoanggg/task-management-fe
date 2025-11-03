import { Skeleton } from "@/components/ui/skeleton";

export function BoardDetailLoading() {
  return (
    <div className="p-8 h-full flex flex-col">
      {/* Skeleton cho tiêu đề Board */}
      <Skeleton className="h-9 w-64 mb-6 animate-pulse" />

      <div className="flex items-start gap-4 flex-grow overflow-x-auto pb-4">
        {/* Tạo 3 cột skeleton để minh họa */}
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-gray-100 dark:bg-slate-800 p-2 rounded-lg w-72 flex-shrink-0"
          >
            {/* Skeleton cho tiêu đề Cột */}
            <Skeleton className="h-6 w-48 mb-4 animate-pulse" />

            {/* Skeleton cho các Task */}
            <div className="space-y-2 mt-2">
              <Skeleton className="h-14 w-full animate-pulse" />
              <Skeleton className="h-10 w-full animate-pulse" />
              <Skeleton className="h-14 w-full animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
