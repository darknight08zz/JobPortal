"use client";

import * as React from "react";
import { 
  Eye, 
  Edit3, 
  Trash2, 
  MoreHorizontal,
  Loader2,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface JobActionMenuProps {
  jobId: string;
  jobTitle: string;
}

export function JobActionMenu({ jobId, jobTitle }: JobActionMenuProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete job listing");
      }

      toast.success("Job listing deleted successfully");
      router.refresh();
    } catch (error) {
      toast.error("Error deleting job listing");
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex justify-end gap-2">
      <Link href={`/jobs/${jobId}`}>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg" aria-label={`View details for ${jobTitle}`}>
          <Eye className="h-4 w-4 text-gray-400" />
        </Button>
      </Link>


      <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <DropdownMenuTrigger 
          render={
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg" aria-label="Open job actions menu">
            <MoreHorizontal className="h-4 w-4 text-gray-400" />
          </Button>

        } />
        <DropdownMenuContent align="end" className="w-56 rounded-xl p-2 animate-in fade-in slide-in-from-top-2">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-2 py-1.5 italic">Actions</DropdownMenuLabel>
          </DropdownMenuGroup>
          
          <Link href={`/employer/jobs/${jobId}`}>
            <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer font-bold">
              <Eye className="h-4 w-4 text-purple-500" /> View Pipeline
            </DropdownMenuItem>
          </Link>
          
          <Link href={`/employer/jobs/${jobId}/edit`}>
            <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer font-bold">
              <Edit3 className="h-4 w-4 text-primary" /> Edit Posting
            </DropdownMenuItem>
          </Link>

          <DropdownMenuSeparator className="my-2" />

          <AlertDialog>
            <AlertDialogTrigger 
              nativeButton={false}
              render={
              <DropdownMenuItem 
                className="rounded-lg gap-2 cursor-pointer font-bold text-destructive focus:bg-destructive/10 focus:text-destructive"
                onSelect={(e) => {
                  e.preventDefault();
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete Listing
              </DropdownMenuItem>
            } />
            <AlertDialogContent className="rounded-2xl border-none shadow-2xl">
              <AlertDialogHeader>
                <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mb-2 mx-auto md:mx-0">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <AlertDialogTitle className="text-2xl font-black italic tracking-tight leading-none">Are you sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground font-medium pt-2">
                  You are about to delete <span className="font-bold text-foreground">"{jobTitle}"</span>. 
                  This will remove the listing from public view and close all current applications.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2 mt-4">
                <AlertDialogCancel className="rounded-xl h-12 flex-1 font-bold border-gray-100 hover:bg-gray-50">Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  className="rounded-xl h-12 flex-1 bg-destructive hover:bg-destructive/90 font-bold shadow-lg shadow-destructive/20"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Delete Listing"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
