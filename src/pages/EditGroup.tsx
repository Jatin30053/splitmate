import { useNavigate, useParams } from "react-router-dom";
import { TopBar } from "@/components/layout/TopBar";
import { GroupForm } from "@/components/common/GroupForm";
import { useAppStore } from "@/store/useAppStore";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertTriangle } from "lucide-react";

export function EditGroup() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { groups, updateGroup } = useAppStore();
  const group = groups.find((g) => g.id === groupId);

  if (!group) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-background">
        <TopBar title="Edit Group" showBack />
        <EmptyState icon={<AlertTriangle className="h-9 w-9" />} title="Group not found" />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Edit Group" showBack />
      <div className="px-4 pt-4">
        <GroupForm
          initial={group}
          submitLabel="Save Changes"
          existingNames={groups.map((g) => g.name)}
          onSubmit={async (values) => {
            await updateGroup(group.id, values);
            navigate(`/groups/${group.id}`, { replace: true });
          }}
        />
      </div>
    </div>
  );
}
