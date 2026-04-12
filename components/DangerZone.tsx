"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { deleteAccountSchema } from "@/lib/validations";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { AlertCircle, Trash2, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface DangerZoneProps {
  hasPassword?: boolean;
}

type DeleteAccountValues = {
  password?: string;
  confirmDelete: string;
};


export function DangerZone({ hasPassword = true }: DangerZoneProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: {
      password: "",
      confirmDelete: "",
    },



  });



  async function onDelete(values: DeleteAccountValues) {

    setIsDeleting(true);
    try {
      const response = await fetch("/api/user/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to delete account");
      }

      toast.success("Account deleted successfully. We're sorry to see you go.");
      
      // Clear session and redirect
      await signOut({ callbackUrl: "/" });
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Card className="border-2 border-rose-100 bg-rose-50/30 rounded-2xl overflow-hidden mt-12 mb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="bg-rose-100/40 pb-8">
        <div className="flex items-center gap-2 mb-1">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          <CardTitle className="text-lg text-rose-900 font-black">Danger Zone</CardTitle>
        </div>
        <CardDescription className="text-rose-700/80 font-medium">Permanently remove your account and all associated data.</CardDescription>
      </CardHeader>
      <CardContent className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <p className="text-sm font-bold text-gray-900">Delete Account</p>
          <p className="text-sm text-gray-500 font-medium">This action is irreversible. All your data will be wiped.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger
            render={
              <Button variant="destructive" className="h-12 px-8 rounded-xl font-black shadow-lg shadow-rose-200 hover:scale-[1.02] active:scale-95 transition-all">
                Delete Account
              </Button>
            }
          />


          <DialogContent className="sm:max-w-[425px] rounded-2xl p-0 overflow-hidden border-none shadow-2xl">
            <DialogHeader className="p-8 bg-rose-50 border-b border-rose-100">
              <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 mb-4 mx-auto sm:mx-0">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <DialogTitle className="text-2xl font-black text-rose-900 text-center sm:text-left">Are you absolutely sure?</DialogTitle>
              <DialogDescription className="text-rose-700 font-medium text-center sm:text-left pt-2 leading-relaxed">
                This will permanently delete your account, your profile, and all associated information from our servers.
              </DialogDescription>
            </DialogHeader>
            <div className="p-8 pb-4">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onDelete)} className="space-y-6">
                  {hasPassword && (
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold text-gray-700">Confirm Password</FormLabel>
                          <FormControl>
                            <Input 
                              type="password" 
                              placeholder="Your current password" 
                              className="h-12 rounded-xl bg-gray-50 border-gray-200"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  
                  <FormField
                    control={form.control}
                    name="confirmDelete"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-gray-700">Confirmation String</FormLabel>
                        <FormDescription className="text-xs font-medium pb-2">
                          Please type <span className="font-black text-rose-600 underline underline-offset-4">DELETE</span> to confirm.
                        </FormDescription>
                        <FormControl>
                          <Input 
                            placeholder="Type DELETE here" 
                            className="h-12 rounded-xl bg-gray-50 border-gray-200 uppercase"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter className="pt-4 flex-col sm:flex-row gap-3">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={() => setIsOpen(false)}
                      className="h-12 rounded-xl font-bold flex-1"
                      disabled={isDeleting}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      variant="destructive" 
                      className="h-12 rounded-xl font-black flex-1 gap-2 shadow-lg shadow-rose-100"
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      Delete Permanently
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </div>
            <div className="p-4 bg-rose-50/50 flex items-center gap-3 justify-center">
               <AlertCircle className="h-4 w-4 text-rose-400" />
               <span className="text-[10px] font-bold uppercase tracking-widest text-rose-400">Security Verified Transaction</span>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
