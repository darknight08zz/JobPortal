import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center bg-white rounded-[2rem] border-2 border-dashed border-gray-100", className)}>
      <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-8 animate-in zoom-in-50 duration-500">
        <Icon className="h-12 w-12 text-primary/30" />
      </div>
      <h3 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">{title}</h3>
      <p className="text-gray-500 font-medium max-w-sm mb-10 leading-relaxed">
        {description}
      </p>
      {action && (
        action.href ? (
          <Link href={action.href}>
            <Button className="rounded-xl font-black px-10 h-14 shadow-2xl shadow-primary/20 hover:scale-105 transition-transform active:scale-95">
              {action.label}
            </Button>
          </Link>
        ) : (
          <Button onClick={action.onClick} className="rounded-xl font-black px-10 h-14 shadow-2xl shadow-primary/20 hover:scale-105 transition-transform active:scale-95">
            {action.label}
          </Button>
        )
      )}
    </div>
  );
}
