"use client";

import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  User as UserIcon, 
  MapPin, 
  Calendar, 
  GripVertical,
  MoreVertical,
  Download
} from "lucide-react";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";


const COLUMNS = [
  { id: "APPLIED", title: "Applied", color: "border-blue-200 bg-blue-50/30" },
  { id: "REVIEWED", title: "Reviewed", color: "border-purple-200 bg-purple-50/30" },
  { id: "SHORTLISTED", title: "Shortlisted", color: "border-amber-200 bg-amber-50/30" },
  { id: "ACCEPTED", title: "Accepted", color: "border-emerald-200 bg-emerald-50/30" },
  { id: "REJECTED", title: "Rejected", color: "border-rose-200 bg-rose-50/30" },
];

interface ApplicationKanbanProps {
  applications: any[];
  onStatusChange: (applicationId: string, newStatus: string) => void;
  onSelectApplicant: (application: any) => void;
}

export function ApplicationKanban({ applications, onStatusChange, onSelectApplicant }: ApplicationKanbanProps) {
  const [isViewingResume, setIsViewingResume] = useState<string | null>(null);

  const handleViewResume = async (applicationId: string) => {
    setIsViewingResume(applicationId);
    try {
      const res = await fetch(`/api/resumes/${applicationId}`);
      if (!res.ok) throw new Error("Failed to fetch signed URL");
      const data = await res.json();
      window.open(data.url, "_blank");
    } catch (error) {
      console.error(error);
      toast.error("Could not load resume. Please try again.");
    } finally {
      setIsViewingResume(null);
    }
  };

  const onDragEnd = (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    onStatusChange(draggableId, destination.droppableId);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-6 overflow-x-auto pb-8 min-h-[600px] scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        {COLUMNS.map((column) => {
          const columnApps = applications.filter(app => app.status === column.id);

          return (
            <div key={column.id} className="flex-shrink-0 w-80 flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-xs uppercase tracking-widest text-gray-500">{column.title}</h3>
                  <Badge variant="secondary" className="rounded-full h-5 min-w-5 flex items-center justify-center p-0 text-[10px] font-black bg-gray-100 text-gray-400">
                    {columnApps.length}
                  </Badge>
                </div>
              </div>

              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={cn(
                      "flex-1 rounded-2xl border-2 border-dashed transition-colors p-3 space-y-3 min-h-[500px]",
                      column.color,
                      snapshot.isDraggingOver ? "border-primary/50 bg-primary/5" : "border-transparent"
                    )}
                  >
                    {columnApps.map((app, index) => (
                      <Draggable key={app.id} draggableId={app.id} index={index}>
                        {(provided, snapshot) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={cn(
                              "border-none shadow-sm hover:shadow-md transition-all group cursor-default",
                              snapshot.isDragging && "shadow-xl ring-2 ring-primary/20 rotate-1"
                            )}
                            onClick={() => onSelectApplicant(app)}
                          >
                            <CardContent className="p-4 space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-black text-[10px]">
                                    {app.applicantName?.charAt(0) || "A"}
                                  </div>
                                  <div>
                                    <h4 className="font-black text-sm text-gray-900 leading-none group-hover:text-primary transition-colors">
                                      {app.applicantName || "Anonymous"}
                                    </h4>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                                      {app.seekerProfile.location || "Location Unknown"}
                                    </p>
                                  </div>
                                </div>
                                <div {...provided.dragHandleProps} className="p-1 hover:bg-gray-100 rounded-lg cursor-grab active:cursor-grabbing">
                                  <GripVertical className="h-4 w-4 text-gray-300 group-hover:text-gray-400 transition-colors" />
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 px-2 py-1 rounded-lg">
                                <Calendar className="h-3 w-3 text-primary/60" /> {formatDate(app.appliedAt)}
                              </div>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-gray-50 group-hover/card:border-gray-100">
                                <div className="flex -space-x-1">
                                  {app.seekerProfile.skills.slice(0, 3).map((skill: string, i: number) => (
                                    <div key={i} className="h-5 px-2 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-[8px] font-black text-gray-400">
                                      {skill}
                                    </div>
                                  ))}
                                  {app.seekerProfile.skills.length > 3 && (
                                    <div className="h-5 px-1.5 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-[8px] font-black text-gray-300">
                                      +{app.seekerProfile.skills.length - 3}
                                    </div>
                                  )}
                                </div>
                                {app.resumeFileName && (
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-7 w-7 p-0 rounded-lg text-primary hover:bg-primary/5" 
                                    onClick={(e) => { e.stopPropagation(); handleViewResume(app.id); }}
                                    disabled={isViewingResume === app.id}
                                  >
                                    {isViewingResume === app.id ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Download className="h-3 w-3" />
                                    )}
                                  </Button>
                                )}

                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
