"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Pagination as BasePagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const createPageUrl = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const onPageChange = (e: React.MouseEvent<HTMLAnchorElement>, pageNumber: number) => {
    e.preventDefault();
    router.push(createPageUrl(pageNumber));
  };

  if (totalPages <= 1) return null;

  // Pagination logic to show neighbors and dots
  const getPages = () => {
    const pages = [];
    const showThreshold = 2; // Show 2 pages around current

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= page - showThreshold && i <= page + showThreshold)
      ) {
        pages.push(i);
      } else if (i === page - showThreshold - 1 || i === page + showThreshold + 1) {
        pages.push("...");
      }
    }
    // Remove consecutive dots
    return pages.filter((v, i, a) => v !== "..." || a[i - 1] !== "...");
  };

  return (
    <BasePagination className="mt-8">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious 
              href={createPageUrl(page - 1)} 
              onClick={(e) => onPageChange(e, page - 1)}
              className="rounded-xl font-bold bg-white border border-gray-100 hover:bg-gray-50"
            />
          </PaginationItem>
        )}

        {getPages().map((p, idx) => (
          <PaginationItem key={idx}>
            {p === "..." ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={createPageUrl(p as number)}
                isActive={p === page}
                onClick={(e) => onPageChange(e, p as number)}
                className={
                  p === page
                    ? "rounded-xl font-black bg-primary text-white border-primary hover:bg-primary/90 hover:text-white"
                    : "rounded-xl font-bold bg-white border border-gray-100 hover:bg-gray-50"
                }
              >
                {p}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        {page < totalPages && (
          <PaginationItem>
            <PaginationNext 
              href={createPageUrl(page + 1)} 
              onClick={(e) => onPageChange(e, page + 1)}
              className="rounded-xl font-bold bg-white border border-gray-100 hover:bg-gray-50"
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </BasePagination>
  );
}
