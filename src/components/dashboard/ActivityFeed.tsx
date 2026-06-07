import { formatDistanceToNow } from "date-fns";
import { CheckCircle2, Clock, FilePlus, RefreshCcw, ShieldAlert, Trash2, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ActivityFeedProps {
  activities: any[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  if (!activities || activities.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        No recent activity
      </div>
    );
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case "created_project":
        return <FilePlus className="w-4 h-4 text-blue-500" />;
      case "updated_project":
      case "updated_task":
        return <RefreshCcw className="w-4 h-4 text-amber-500" />;
      case "deleted_project":
      case "deleted_task":
        return <Trash2 className="w-4 h-4 text-destructive" />;
      case "created_task":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "created_user":
        return <UserPlus className="w-4 h-4 text-primary" />;
      case "deleted_user":
        return <ShieldAlert className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const formatActionMessage = (activity: any) => {
    const type = activity.entityType;
    const name = activity.metadata?.entityName || activity.entityId;
    
    switch (activity.action) {
      case "created_project": return `created project "${name}"`;
      case "updated_project": return `updated project "${name}"`;
      case "deleted_project": return `deleted project "${name}"`;
      case "created_task": return `created task "${name}"`;
      case "updated_task": return `updated task "${name}"`;
      case "deleted_task": return `deleted task "${name}"`;
      case "created_user": return `invited user "${name}"`;
      case "deleted_user": return `deactivated user "${name}"`;
      default: return `modified a ${type}`;
    }
  };

  return (
    <div className="space-y-4 px-4 py-2">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start gap-4">
          <Avatar className="w-8 h-8 mt-1 border border-border">
            <AvatarImage src={activity.user?.avatarUrl} />
            <AvatarFallback className="text-[10px]">
              {activity.user?.name?.substring(0,2).toUpperCase() || "UN"}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-1">
            <p className="text-sm">
              <span className="font-medium text-foreground">{activity.user?.name || "Unknown User"}</span>
              {" "}
              <span className="text-muted-foreground">{formatActionMessage(activity)}</span>
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {getActionIcon(activity.action)}
              <span>{formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
