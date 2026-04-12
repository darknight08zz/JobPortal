import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export default function JobsLoading() {
  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-7xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div className="space-y-4">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-4 w-96 rounded-lg" />
        </div>
        <Skeleton className="h-14 w-full md:w-48 rounded-2xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar Filter Skeleton */}
        <div className="lg:col-span-1 hidden lg:block space-y-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
               <Skeleton className="h-4 w-24 rounded-lg" />
               <div className="space-y-3">
                  <Skeleton className="h-10 w-full rounded-xl" />
                  <Skeleton className="h-10 w-full rounded-xl" />
               </div>
            </div>
          ))}
        </div>

        {/* Jobs List Skeleton */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between mb-8">
            <Skeleton className="h-4 w-32 rounded-lg" />
            <Skeleton className="h-10 w-48 rounded-xl" />
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i} className="border-gray-100 shadow-sm rounded-3xl overflow-hidden">
                <CardHeader className="flex flex-row items-start justify-between p-8">
                  <div className="flex gap-6">
                    <Skeleton className="h-14 w-14 rounded-2xl shrink-0" />
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-64 rounded-lg" />
                      <Skeleton className="h-4 w-40 rounded-lg" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-24 rounded-full" />
                </CardHeader>
                <CardContent className="px-8 pb-8">
                  <div className="flex gap-6">
                    <Skeleton className="h-4 w-32 rounded-lg" />
                    <Skeleton className="h-4 w-32 rounded-lg" />
                    <Skeleton className="h-4 w-32 rounded-lg" />
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50/50 px-8 py-6 flex justify-between items-center border-t border-gray-100">
                   <Skeleton className="h-4 w-24 rounded-lg" />
                   <Skeleton className="h-10 w-32 rounded-xl" />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
