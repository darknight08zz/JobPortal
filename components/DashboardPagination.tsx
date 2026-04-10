"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface DashboardPaginationProps {
  totalPages: number;
}

export function DashboardPagination({ totalPages }: DashboardPaginationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentPage = Number(searchParams.get("page")) || 1;

  const createPageUrl = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  if (totalPages <= 1) return null;

  return (
    <Pagination className="mt-8">
      <PaginationContent>
        {currentPage > 1 && (
          <PaginationItem>
            <PaginationPrevious 
              href={createPageUrl(currentPage - 1)} 
              className="bg-white border rounded-xl font-bold"
            />
          </PaginationItem>
        )}
        
        {[...Array(totalPages)].map((_, i) => {
          const page = i + 1;
          // Basic logic: show current, first, last, and neighbors
          if (
            page === 1 ||
            page === totalPages ||
            (page >= currentPage - 1 && page <= currentPage + 1)
          ) {
            return (
              <PaginationItem key={page}>
                <PaginationLink
                  href={createPageUrl(page)}
                  isActive={page === currentPage}
                  className={
                    page === currentPage
                      ? "rounded-xl font-black bg-primary text-white hover:bg-primary/90"
                      : "rounded-xl font-bold bg-white"
                  }
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            );
          } else if (
            page === currentPage - 2 ||
            page === currentPage + 2
          ) {
            return <PaginationEllipsis key={page} />;
          }
          return null;
        })}

        {currentPage < totalPages && (
          <PaginationItem>
            <PaginationNext 
              href={createPageUrl(currentPage + 1)} 
              className="bg-white border rounded-xl font-bold"
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}
