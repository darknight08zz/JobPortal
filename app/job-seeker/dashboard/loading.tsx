import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";

export default function JobSeekerDashboardLoading() {
  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-4 w-48 rounded-lg" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-12 w-32 rounded-xl" />
          <Skeleton className="h-12 w-32 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-none shadow-sm rounded-2xl">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 rounded-lg mb-1" />
              <Skeleton className="h-3 w-32 rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-8 border-none shadow-sm rounded-3xl overflow-hidden">
          <CardHeader className="bg-gray-50/50 p-8">
            <div className="flex justify-between items-center">
               <Skeleton className="h-6 w-32 rounded-lg" />
               <Skeleton className="h-10 w-48 rounded-xl" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
             <Table>
                <TableHeader className="bg-gray-50/50 border-b">
                  <TableRow>
                    <TableHead className="py-4 pl-8"><Skeleton className="h-4 w-20" /></TableHead>
                    <TableHead><Skeleton className="h-4 w-24" /></TableHead>
                    <TableHead><Skeleton className="h-4 w-24" /></TableHead>
                    <TableHead className="text-right pr-8"><Skeleton className="h-4 w-16 ml-auto" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                   {[1, 2, 3, 4].map((i) => (
                      <TableRow key={i}>
                         <TableCell className="py-6 pl-8"><Skeleton className="h-4 w-48 rounded-lg" /></TableCell>
                         <TableCell><Skeleton className="h-4 w-32 rounded-lg" /></TableCell>
                         <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                         <TableCell className="text-right pr-8"><Skeleton className="h-8 w-24 rounded-xl ml-auto" /></TableCell>
                      </TableRow>
                   ))}
                </TableBody>
             </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 border-none shadow-sm rounded-3xl overflow-hidden">
           <CardHeader className="p-8 pb-4">
              <Skeleton className="h-6 w-32 rounded-lg" />
           </CardHeader>
           <CardContent className="p-8 pt-0 space-y-6">
              <div className="flex items-center gap-4">
                 <Skeleton className="h-16 w-16 rounded-2xl" />
                 <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-full rounded-lg" />
                    <Skeleton className="h-3 w-32 rounded-lg" />
                 </div>
              </div>
              <Skeleton className="h-4 w-full rounded-lg" />
              <Skeleton className="h-4 w-full rounded-lg" />
              <Skeleton className="h-4 w-2/3 rounded-lg" />
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
